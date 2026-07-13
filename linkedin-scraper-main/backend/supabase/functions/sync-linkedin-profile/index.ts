// Supabase Edge Function: sync-linkedin-profile
// Receives scraped LinkedIn profile data from the scraper extension,
// re-hosts the profile picture in Storage, and upserts the profile into
// linkedin_scraped_profiles.
//
// This is the portable ingestion template for the LinkedIn scraper module.
// Deploy steps, auth model, and adopter obligations: see ../../INTEGRATION.md.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// Retarget storage here if your project uses a different bucket/folder.
// The bucket and its policies are created by the bundled migrations.
const PHOTO_BUCKET = "profile-photos";
const PHOTO_PREFIX = "linkedin";

const CORS_HEADERS = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers":
        "authorization, x-client-info, apikey, content-type, x-scraper-secret",
};

// Wire contract. Mirrors ProfilePayload in the extension's src/core/types.ts —
// deliberate duplication (this Deno function cannot import the extension's
// TypeScript). Keep both in sync; the contract is documented in
// ../../INTEGRATION.md.
interface ProfilePayload {
    name: string;
    designation: string;
    companyName: string;
    profileLink: string;
    location: string;
    educationInstitute: string;
    degree: string;
    educationTimeline: string;
    profilePicture: string;
    profilePictureBase64?: string | null;
    profilePictureType?: string | null;
    connectionDegree: string;
    syncedBy?: string;
}

/**
 * linkedin_url is the upsert key, and LinkedIn serves one profile under many
 * URL variants (trailing slash, casing, query params). Normalize so every
 * variant maps to the same row and photo file.
 */
function normalizeLinkedInUrl(raw: string): string {
    return raw.trim().split(/[?#]/)[0].replace(/\/+$/, "").toLowerCase();
}

async function hashHex(input: string): Promise<string> {
    const digest = await crypto.subtle.digest(
        "SHA-256",
        new TextEncoder().encode(input),
    );
    return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("")
        .slice(0, 16);
}

Deno.serve(async (req) => {
    // Handle CORS preflight
    if (req.method === "OPTIONS") {
        return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    if (req.method !== "POST") {
        return new Response(JSON.stringify({ error: "Method not allowed" }), {
            status: 405,
            headers: { ...CORS_HEADERS, "content-type": "application/json" },
        });
    }

    // ── Supabase client (service role — bypasses RLS) ────────────────────────
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // ── Auth: shared secret ──────────────────────────────────────────────────
    // Env secret wins when set; otherwise fall back to the RLS-locked
    // portal_config table (useful when your role can't set function env
    // secrets).
    let secret = Deno.env.get("SCRAPER_SECRET") ?? "";
    if (!secret) {
        const { data: configRow } = await supabase
            .from("portal_config")
            .select("value")
            .eq("key", "scraper_secret")
            .maybeSingle();
        secret = configRow?.value ?? "";
    }

    // JWT verification is on, so Authorization carries the anon key; the
    // scraper secret arrives in x-scraper-secret. Bearer is kept as a
    // fallback for deployments without the JWT gate.
    const authHeader = req.headers.get("Authorization") ?? "";
    const bearerToken = authHeader.replace(/^Bearer\s+/i, "");
    const providedSecret = req.headers.get("x-scraper-secret") ?? bearerToken;

    if (!secret || providedSecret !== secret) {
        return new Response(JSON.stringify({ error: "Unauthorized" }), {
            status: 401,
            headers: { ...CORS_HEADERS, "content-type": "application/json" },
        });
    }

    // ── Parse body ───────────────────────────────────────────────────────────
    let payload: ProfilePayload;
    try {
        payload = await req.json();
    } catch {
        return new Response(JSON.stringify({ error: "Invalid JSON body" }), {
            status: 400,
            headers: { ...CORS_HEADERS, "content-type": "application/json" },
        });
    }

    if (!payload.name || !payload.profileLink) {
        return new Response(
            JSON.stringify({ error: "name and profileLink are required" }),
            { status: 400, headers: { ...CORS_HEADERS, "content-type": "application/json" } },
        );
    }

    payload.profileLink = normalizeLinkedInUrl(payload.profileLink);

    // ── Re-host profile picture ──────────────────────────────────────────────
    // Preferred path: the extension downloads the photo browser-side (the
    // LinkedIn CDN rejects server fetches) and ships base64. Fallback: try
    // fetching the URL from here. Either way the row survives without a photo.
    let hostedPictureUrl: string | null = null;
    const originalPicture = payload.profilePicture || null;

    let imgBuffer: Uint8Array | null = null;
    let imgContentType = "image/jpeg";

    if (payload.profilePictureBase64) {
        try {
            imgBuffer = Uint8Array.from(
                atob(payload.profilePictureBase64),
                (c) => c.charCodeAt(0),
            );
            imgContentType = payload.profilePictureType || "image/jpeg";
        } catch {
            console.error("Invalid base64 profile picture — ignoring");
        }
    } else if (originalPicture) {
        try {
            const imgResponse = await fetch(originalPicture, {
                headers: { "User-Agent": "LinkedIn-Scraper-Sync/1.0" },
            });
            if (imgResponse.ok) {
                imgBuffer = new Uint8Array(await imgResponse.arrayBuffer());
                imgContentType =
                    imgResponse.headers.get("content-type") || "image/jpeg";
            } else {
                console.error(`Image download failed: ${imgResponse.status}`);
            }
        } catch (err) {
            console.error("Image download failed:", err);
        }
    }

    if (imgBuffer) {
        // Key the file on the profile URL so re-syncs overwrite in place
        const hash = await hashHex(payload.profileLink);
        const filePath = `${PHOTO_PREFIX}/${hash}.jpg`;

        const { error: uploadError } = await supabase.storage
            .from(PHOTO_BUCKET)
            .upload(filePath, imgBuffer, {
                contentType: imgContentType,
                upsert: true,
            });

        if (!uploadError) {
            const { data: urlData } = supabase.storage
                .from(PHOTO_BUCKET)
                .getPublicUrl(filePath);
            hostedPictureUrl = urlData.publicUrl;
        } else {
            console.error("Storage upload failed:", uploadError.message);
        }
    }

    // ── Upsert profile ───────────────────────────────────────────────────────
    const { data, error } = await supabase.rpc("upsert_linkedin_profile", {
        p_name: payload.name,
        p_linkedin_url: payload.profileLink,
        p_designation: payload.designation || null,
        p_company_name: payload.companyName || null,
        p_location: payload.location || null,
        p_education_institute: payload.educationInstitute || null,
        p_degree: payload.degree || null,
        p_education_timeline: payload.educationTimeline || null,
        p_profile_picture_url: hostedPictureUrl,
        p_original_picture_url: originalPicture,
        p_connection_degree: payload.connectionDegree || null,
        p_synced_by: payload.syncedBy || "anonymous",
    });

    if (error) {
        console.error("Upsert failed:", error.message);
        return new Response(
            JSON.stringify({ error: "Database upsert failed", detail: error.message }),
            { status: 500, headers: { ...CORS_HEADERS, "content-type": "application/json" } },
        );
    }

    return new Response(JSON.stringify(data), {
        status: 200,
        headers: { ...CORS_HEADERS, "content-type": "application/json" },
    });
});
