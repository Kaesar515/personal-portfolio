## Why I replaced my spreadsheet

I used to practice CPU scheduling for my Real-Time Systems exam in Excel. One wrong cell could throw off the rest of the timeline. Clearing it and filling in the same example again took time I wanted to spend figuring out why one task ran before another.

## Try it before seeing the answer

I built a browser exercise where I could enter tasks, draw my own schedule and compare it with the computed one. The first place the two timelines differ is usually the most interesting. Which tasks were ready at that instant? Which one had priority?

## Changing the rules

The tool supports EDD, EDF and rate-monotonic scheduling, including a shared resource in RMS. I could change one deadline and try again while I still remembered why I’d made the last mistake.

I originally built RTS-Schedule for myself. Many of my friends and classmates at university used it to prepare for the exam too.
