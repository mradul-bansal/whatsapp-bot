export default async function handler(req, res) {
  const VERIFY_TOKEN = process.env.VERIFY_TOKEN;

  // STEP 1: THE HANDSHAKE (GET REQUEST)
  if (req.method === 'GET') {
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];

    if (mode === 'subscribe' && token === VERIFY_TOKEN) {
      console.log('WEBHOOK_VERIFIED');
      return res.status(200).send(challenge);
    } else {
      return res.status(403).json({ error: 'Verification failed' });
    }
  }

  // STEP 2: RECEIVING MESSAGES (POST REQUEST)
  if (req.method === 'POST') {
    const body = req.body;

    // Check if it's a WhatsApp status update or message
    if (body.object === 'whatsapp_business_account') {
      const entry = body.entry?.[0];
      const changes = entry?.changes?.[0];
      const value = changes?.value;
      const message = value?.messages?.[0];

      if (message) {
        const phone_number_id = value.metadata.phone_number_id;
        const from = message.from; // Customer's phone number
        const msg_body = message.text?.body; // What they typed

        console.log(`Incoming message from ${from}: ${msg_body}`);

        // Example: Add your outgoing API call here to reply to the customer
        // Send them the Manish Enterprises catalog or order options
      }
      return res.status(200).send('EVENT_RECEIVED');
    } else {
      return res.status(404).send('Not Found');
    }
  }

  // If not GET or POST
  return res.status(405).json({ error: 'Method not allowed' });
}
