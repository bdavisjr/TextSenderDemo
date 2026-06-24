# Text Sender Demo Test Samples

Copy these into the message box to verify cleaning, link preservation, and the 500 character cap.

## 1. Plain Text

Hello Bobby, your appointment is confirmed for Friday at 2:30 PM. Reply YES to confirm or call us with questions.

## 2. Basic HTML

<p>Hello <strong>Bobby</strong>,</p>
<p>Your quote is ready. Please review it when you have a minute.</p>

## 3. Link Preservation

<p>Your invoice is ready:</p>
<p><a href="https://example.com/invoices/INV-1042">View invoice</a></p>

Expected cleaned text:

Your invoice is ready:

View invoice https://example.com/invoices/INV-1042

## 4. Link Where Text Is Already URL

<p>Track your order here: <a href="https://example.com/track/ABC123">https://example.com/track/ABC123</a></p>

Expected cleaned text:

Track your order here: https://example.com/track/ABC123

## 5. Multiple Links

<div>
	<p>Hi Bobby, here are your links:</p>
	<ul>
		<li><a href="https://example.com/pay">Pay balance</a></li>
		<li><a href="https://example.com/reschedule">Reschedule visit</a></li>
	</ul>
</div>

## 6. Unsupported HTML Should Be Removed

<style>body { color: red; }</style>
<script>alert("do not keep this")</script>
<p>This part should remain.</p>
<iframe src="https://example.com/embed"></iframe>
<p><a href="https://example.com/safe-link">Safe link</a></p>

## 7. Long Message For 500 Character Limit

This is a long test message designed to prove that the text sender demo limits outgoing SMS content to five hundred characters. It includes enough detail to push past the maximum length once pasted into the message field. The demo should stop accepting characters after the limit and the counter should never go above 500. Here is a link too: https://example.com/very/long/path/for/testing. Add another sentence about scheduling, reminders, confirmations, support instructions, and reply handling so the cap is definitely reached.

## 8. Relative Link

<p>Review your account page: <a href="/account/settings">Account settings</a></p>

Expected cleaned text will use the current page URL as the base for the relative link.

## 9. Line Breaks

<p>Hi Bobby,<br>Estimate approved.<br>Install window: 8 AM - 12 PM.<br>Reply C to confirm.</p>

## 10. Mock Send Payload Check

To:

+15550101234

Message:

Reminder: your service visit is tomorrow at 9 AM. Details: https://example.com/visit/90210

Expected mock result includes:

- ok: true
- provider: twilio-mock
- messageSid starting with SM_MOCK_
- to: +15550101234
- body: the cleaned message
- characters: message length
