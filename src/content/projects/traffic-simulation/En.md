## Five people, one running simulation

In our university Java course, five of us spent about three months building an application around Eclipse SUMO. We wanted to change traffic while a simulation was running and see the consequences on the map and in the statistics.

I wanted to learn how to keep a Java interface responsive while a second program was continuously calculating new positions for vehicles. The challenge grew as we brought our separate parts together. Adding one car could affect the simulation, the map and the figures on the dashboard.

## Keeping the map and the numbers in sync

I worked on the Java wrapper that connects to SUMO, advances the simulation one step at a time and closes the connection. I was also responsible for the background thread running those steps. That let JavaFX handle the controls and draw the map while SUMO continued to calculate.

### One frame at a time

If the display reads vehicle positions and average speed separately, the simulation may advance between the two reads. The result can look convincing even though the map and the numbers describe different moments.

We collected vehicle positions, traffic light states and statistics in a single Java record called SimSnapshot. At each step the simulation produces a new snapshot. When JavaFX is ready to draw, it reads the latest one.

### Bringing the pieces together

When our fifth team member joined partway through, I integrated their code with the existing application. That took me back and forth between the simulation logic and the interface. Tracking down performance issues meant following an update all the way from a SUMO command to the frame that appeared on screen.

## What we could demonstrate together

We could add vehicles, change traffic lights, run stress tests and watch the statistics change. At the end of a run, we could save a CSV log for later analysis. Our team earned a strong grade for the project.

The lesson I took into later projects was to agree early on what one complete update looks like. In our case, defining that snapshot gave us a way to reason about the whole program even when we were working on different parts.
