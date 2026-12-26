## A site I could put online myself

This site was the first project in my collection. I wanted a place to show what I was building and to learn how to take a site from my computer to a live deployment. The contact form gave me a concrete question to work through. How could I let a visitor send me an email without giving their browser access to my email credentials?

## After someone presses Send

The browser collects a message. On the server I check the input and verify the CAPTCHA before asking the email provider to deliver it. I keep provider credentials in the server environment and escape the visitor’s text before inserting it into an HTML email.

What should the form tell someone if the email service never replies? I set a ten-second limit on the request. If that time runs out, the form shows an error. A visitor who spent time writing a message deserves to know when I can’t confirm it was sent.

## How I test a message without sending it

In one test, I simulate an email service that never replies. It checks that the server stops waiting and reports the failure without passing private details back to the browser. I run the same test against the local server and the function I deploy.

I keep notes on failures and how I checked each fix. When I come back to the code with an AI assistant, those notes give us a starting point. The test lets me check a proposed change immediately. To check delivery after deployment, I still need to send a real message through the site and look for it in my inbox.
