const axios = require('axios');

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).send('Method Not Allowed');

  const { message } = req.body;
  if (!message) return res.status(200).send('OK');

  const TG_TOKEN = process.env.TG_TOKEN;
  const MAKE_URL = process.env.MAKE_URL;

  try {
    let fileId = null;
    let text = message.caption || message.text || '';
    let type = 'text';

    if (message.photo) {
      fileId = message.photo[message.photo.length - 1].file_id;
      type = 'photo';
    } else if (message.video) {
      fileId = message.video.file_id;
      type = 'video';
    }

    let mediaUrl = null;
    if (fileId) {
      const fileRes = await axios.get(`https://api.telegram.org/bot${TG_TOKEN}/getFile?file_id=${fileId}`);
      const filePath = fileRes.data.result.file_path;
      mediaUrl = `https://api.telegram.org/file/bot${TG_TOKEN}/${filePath}`;
    }

    await axios.post(MAKE_URL, {
      type: type,
      text: text,
      media_url: mediaUrl,
      chat_id: message.chat?.id,
      message_id: message.message_id,
      media_group_id: message.media_group_id,
      raw_data: message
    });

    return res.status(200).send('OK');
  } catch (error) {
    console.error(error);
    return res.status(200).send('OK');
  }
}
