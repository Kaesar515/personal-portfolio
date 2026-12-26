## I remember the appointment. Where’s the letter?

I started iSearch because finding a file on my Windows PC often took longer than I expected, even when I knew its name. I wanted those searches to feel instant. I also wanted to find files whose names I’d forgotten.

I might remember which clinic sent me a letter and what the visit was for. I’m unlikely to remember what the scanner called the PDF or where I saved it. I wanted to learn how to build a local search engine that could find the letter from those clues alone.

## Three ways to find a file

I designed the Windows app around what I still know about a file. Each kind of clue takes a different path through the system.

### Part of a filename

A Windows service reads file information from NTFS and tracks changes. I built a separate index for names so a search can return files while the app is still processing their contents. A few fragments, even out of order or with a small spelling mistake, can be enough.

### Words from the document

For exact words, I use SQLite’s full-text search to look up passages without reopening every document.

### A description of a document or photo

For a description, a local model turns the query and the prepared material into lists of numbers called embeddings. Comparing those lists lets me search for a scene like a cat on a bed, even when the photo has only a camera-generated name.

I grouped matches by file and added a preview. That lets me check a passage or a photo before opening the file. The same index is available to compatible AI assistants through an optional MCP connection. I choose which folder to share and whether to include excerpts. A cloud assistant may send that information to its provider.

## Where the search is fast and where it misses

In a comparison with Windows Search, both systems found the right file in all 30 trials for each task. iSearch had a lower median lookup time for both tasks.

### The harder test was finding the right page

In everyday use I’ve had the most consistent results with filenames, exact phrases, photos and short documents. A long PDF can contain dozens of passages about the same subject. When I search by meaning, the right file can come up first while the passage I need is still several results down.

I replayed 27 queries after changing how iSearch combines text and visual matches. The number of queries with the right page among the first three results rose from 12 to 15. In the other 12 cases, the page was missing from the top three. A separate ranking model improved the total in another trial, but it pushed out a previous success and added delay. I kept it experimental.

My next step is to separate pages that never made it into the index from pages that were available but ranked too low. Only the second problem can be fixed by changing the order of the results.
