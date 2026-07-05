const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

// Menyimpan riwayat percakapan untuk dikirim ke API
let conversation = [];

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  appendMessage('user', userMessage);
  input.value = '';

  // Tampilkan indikator loading
  const loadingMsg = appendMessage('bot', 'Sedang mengetik...');

  try {
    // Tambahkan pesan user ke riwayat percakapan
    conversation.push({ role: 'user', text: userMessage });

    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ conversation }),
    });

    if (!response.ok) {
      throw new Error(`Error ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();

    // Hapus indikator loading
    loadingMsg.remove();

    // Tampilkan balasan bot dengan Markdown
    const botMessage = data.result || 'Maaf, tidak ada respons.';
    appendMessage('bot', botMessage, true); // true = render Markdown

    // Tambahkan balasan bot ke riwayat percakapan
    conversation.push({ role: 'model', text: botMessage });

  } catch (error) {
    // Hapus indikator loading
    loadingMsg.remove();
    appendMessage('bot', `Error: ${error.message}`);
    console.error('Chat error:', error);
  }
});

function appendMessage(sender, text, isMarkdown = false) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);

  if (isMarkdown && sender === 'bot') {
    // Render Markdown untuk pesan bot
    msg.innerHTML = marked.parse(text);
    msg.classList.add('markdown-content');
  } else {
    msg.textContent = text;
  }

  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg; // Mengembalikan elemen untuk bisa dihapus nanti
}
