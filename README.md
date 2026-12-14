# Manual Finder

**Same question, different page.** In Ultrasound Workspace 6.0, the glossary begins on PDF page 183. In 7.0 it starts on page 194. This small, independent experiment keeps a section lookup tied to the selected manual revision.

## Try it offline

Download [index.html](index.html) and open it locally in a modern browser. No package install, sign-in or document upload is required. Change the revision with the search text unchanged. The link opens the publisher's PDF online.

| Try this | 6.0 | 7.0 |
|---|---:|---:|
| Where are abbreviations defined? | 183 | 194 |
| Report preview | 66 | 74 |
| Study export | 36 | 44 |
| Preferences | Clarify | Clarify |
| Battery warranty | No match | No match |

## Design

The browser matches normalized terms against eight curated section paths per edition. It requires a unique match and constructs the citation from the edition ID, section and PDF page. No embeddings or vector database are used. Unknown words can cause missed matches. The browser uses a fixed answer format.

The optional command-line interface adds local generative retrieval for paraphrases. On a lexical miss, an Ollama model can nominate a section ID from the catalog. The program retrieves the page from the selected edition and labels the result as a suggestion. A model can select the wrong heading, so check the linked document. This is a retrieval prototype for a future RAG system, not a full-text assistant.

## Run with Node.js 20 or newer

    node search.cjs --test
    node search.cjs 7.0 "Report preview"

Optional model mode in PowerShell, with Ollama running on localhost and the model already installed:

    $env:LOCAL_MODEL = "qwen2.5:1.5b"
    node search.cjs 7.0 "Where can I see a preview of my report"

For offline use, choose a local model and disable cloud inference. The CLI sends only the query and heading catalog to the local Ollama endpoint. Tests use two simulated responses plus 16 page lookups and six refusal or clarification cases. These are regression checks, not accuracy estimates.

## Public sources

Section locations were checked against the PDF bookmarks of Philips Ultrasound Workspace Instructions for Use, English editions [6.0, January 2025](https://www.documents.philips.com/assets/Instruction%20for%20Use/20250304/68ebe824df454234a41db29600d35415.pdf?feed=ifu_docs_feed) and [7.0, August 2025](https://www.documents.philips.com/assets/Instruction%20for%20Use/20250711/2b423faa66f84ab4926eb3170078473d.pdf?feed=ifu_docs_feed). The PDFs are not bundled.

Independent portfolio demonstration by Aishwar Srivastava. No affiliation with Philips. For documentation navigation only. Do not enter patient information or use this tool for clinical decisions or device operation.
