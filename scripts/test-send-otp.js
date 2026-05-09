#!/usr/bin/env node
(async () => {
  try {
    const { sendOTP } = await import('../lib/email.js');
    await sendOTP('devtest@example.com', '123456');
    console.log('sendOTP executed');
  } catch (err) {
    console.error('test-send-otp error:', err);
    process.exitCode = 1;
  }
})();
