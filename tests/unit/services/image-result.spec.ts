import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchImageResult } from "@/services/image-result";

describe( "Opening an image job", () => {
    afterEach( () => vi.unstubAllGlobals() );

    it( "rejects non-images, unfinished results and foreign hosts without fetching", async () => {
        const request = vi.fn();
        vi.stubGlobal( "fetch", request );
        for ( const job of [ {}, { status: "pending" }, { status: "completed", type: "video", output: "/media/movie.mp4" },
            { status: "completed", output: "https://pixeldojo.ai.example.org/x" } ] ) {
            await expect( fetchImageResult( JSON.stringify( job ))).rejects.toThrow();
        }
        expect( request ).not.toHaveBeenCalled();
    });

    it( "fetches only the first output and keeps the signed URL out of the file name", async () => {
        const request = vi.fn( async () => new Response( "png", { headers: { "content-type": "image/png" } }));
        vi.stubGlobal( "fetch", request );
        const urls = [ "https://cdn.pixeldojo.ai/a.png?signature=1", "https://pixelrouter.ai/media/portrait.png" ];
        for ( const output of [ { images: [ urls[ 0 ], urls[ 1 ] ] }, "/media/portrait.png" ] ) {
            const file = await fetchImageResult( JSON.stringify({ status: "completed", output }));
            expect( file.name ).toBe( "result.png" );
        }
        expect( request ).toHaveBeenCalledTimes( 2 );
        for ( const url of urls ) {
            expect( request ).toHaveBeenCalledWith( new URL( url ), expect.objectContaining({
                credentials: "omit", redirect: "error", referrerPolicy: "no-referrer"
            }));
        }
    });
});
