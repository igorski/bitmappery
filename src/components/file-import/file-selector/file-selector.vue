/**
 * The MIT License (MIT)
 *
 * Igor Zinken 2020-2022 - https://www.igorski.nl
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy of
 * this software and associated documentation files (the "Software"), to deal in
 * the Software without restriction, including without limitation the rights to
 * use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of
 * the Software, and to permit persons to whom the Software is furnished to do so,
 * subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS
 * FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
 * COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER
 * IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
 * CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
 */
<template>
    <div class="form">
        <label
            for="file"
            class="file-label button button--secondary button--block"
        >{{ t( "importLocalFile" ) }}</label>
        <input
            type="file"
            id="file"
            multiple
            :accept="acceptedFileTypes"
            @change="handleFileSelect"
        />
        <details class="image-result">
            <summary>{{ t( "importResult" ) }}</summary>
            <label for="image-job">{{ t( "resultLabel" ) }}</label>
            <textarea
                id="image-job"
                rows="3"
                maxlength="131072"
                v-model="receipt"
                :disabled="busy"
                @input="failed = false"
                spellcheck="false"
            ></textarea>
            <p v-if="failed" role="alert">{{ t( "resultError" ) }}</p>
            <button
                type="button"
                class="button button--secondary button--block"
                :disabled="busy || !receipt.trim()"
                @click="importResult()"
            >{{ t( busy ? "fetchingResult" : "fetchResult" ) }}</button>
        </details>
    </div>
</template>

<script lang="ts">
import { type ComposerTranslation, useI18n } from "vue-i18n";
import ImageToDocumentManager from "@/mixins/image-to-document-manager";
import { fetchImageResult } from "@/services/image-result";
import { loadImageFiles } from "@/services/file-loader-queue";
import messages from "./messages.json";

export default {
    mixins: [ ImageToDocumentManager ],
    data: () => ({ receipt: "", busy: false, failed: false }),
    methods: {
        async importResult(): Promise<void> {
            if ( this.busy ) return;
            this.busy = true;
            this.failed = false;
            try {
                const file = await fetchImageResult( this.receipt );
                await loadImageFiles( [ file ], this.addLoadedFile.bind( this ));
                this.receipt = "";
            } catch {
                this.failed = true;
            } finally {
                this.busy = false;
            }
        },
    },
    setup(): { t: ComposerTranslation } {
        const { t } = useI18n({ messages });
        return { t };
    },
};
</script>

<style lang="scss" scoped>
@use "@/styles/_mixins";
@use "@/styles/typography";

.image-result {
    margin-top: 1em;
    text-align: left;

    summary { cursor: pointer; }
    label, textarea { display: block; margin: 0.5em 0; }
    textarea { width: 100%; box-sizing: border-box; }
}

#file {
    /* hide this ugly thing, use the label as interaction */
    position: absolute;
    top: 0;
    left: -9999px;
}
</style>
