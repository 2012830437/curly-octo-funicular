// api/chat.js - 已配置完成，直接部署可用
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: '仅支持 POST 请求' });
  }

  try {
    const { question } = req.body;
    if (!question?.trim()) {
      return res.status(400).json({ error: '题目内容不能为空' });
    }

    // 已配置好的豆包密钥
    const apiKey = 'ark-00b4dd00-e46c-4ae4-9eef-8c12a3ea37a6-be72c';
    const endpointId = 'doubao-seed-2-1-pro-260628';

    const response = await fetch(
      'https://ark.cn-beijing.volces.com/api/v3/chat/completions',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: endpointId,
          messages: [
            {
              role: 'system',
              content: '你是大学《思想道德与法治》课程的专业助教，请准确回答题目，给出标准答案和简洁解析。如果是选择题，先给出正确选项，再简要说明理由。'
            },
            {
              role: 'user',
              content: question
            }
          ],
          temperature: 0.2,
          stream: false
        })
      }
    );

    const data = await response.json();
    
    if (data.error) {
      return res.status(500).json({ error: data.error.message || 'AI调用失败' });
    }

    const answer = data.choices[0].message.content;
    res.status(200).json({ answer });

  } catch (error) {
    res.status(500).json({ error: '服务器异常：' + error.message });
  }
}