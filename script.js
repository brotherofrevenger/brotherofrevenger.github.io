window.onload = function () {
  const mapElement = document.getElementById('campus-map');
  const mapStatus = document.getElementById('map-status');
  const chatForm = document.getElementById('chat-form');
  const chatInput = document.getElementById('chat-input');
  const sendButton = document.getElementById('chat-send');
  const voiceButton = document.getElementById('chat-voice');
  const chatLog = document.getElementById('chat-log');
  const chatStatus = document.getElementById('chat-status');
  const keywordDetails = document.getElementById('chat-keywords');
  const visitorName = 'Очередной Пользователь Сайта';
  const replyGroups = [
    {
      keywords: ['привет', 'здравствуй', 'здравствуйте', 'hello'],
      replies: [
        'Привет! Командир на связи. Что обсудим - рыбалку или походы?',
        'Здорово! Как бы ты провёл выходные на природе?',
        'Привет! Ты больше любишь посидеть с удочкой или пройтись по лесной тропе?'
      ]
    },
    {
      keywords: ['гриб', 'грибы', 'гриба', 'грибов', 'грибах', 'грибами', 'грибочки', 'грибной', 'грибная', 'боровик', 'боровики', 'лисички'],
      replies: [
        'Люблю ходить за грибами после дождя. В лесу тихо, и всё время кажется, что следующий гриб прямо за поворотом.',
        'Самое приятное в походе за грибами - заметить первый гриб. У тебя есть любимое место в лесу?',
        'Бывает, час ходишь за грибами, а первый замечаешь уже на обратном пути.'
      ]
    },
    {
      keywords: ['поход', 'походы', 'походе', 'походов', 'походах', 'маршрут', 'маршруты', 'палатка', 'палатки', 'палатку', 'палатке', 'кемпинг', 'рюкзак', 'привал', 'костёр', 'костер', 'тропа', 'тропы', 'горы', 'горах'],
      replies: [
        'Моя любимая часть похода - привал с горячим чаем. Чуть посидишь, и снова хочется идти.',
        'Я бы выбрал тропу до озера и остался там на ночь в палатке. А ты предпочитаешь поход на день или с ночёвкой?',
        'Люблю маршруты, где за последним поворотом открывается красивый вид. Ради него и хочется дойти до конца.'
      ]
    },
    {
      keywords: ['рыбалка', 'рыбалку', 'рыбалке', 'рыбалки', 'рыба', 'рыбу', 'рыбы', 'улов', 'клёв', 'клев', 'щука', 'окунь'],
      replies: [
        'Самая большая рыба в любой рыбацкой байке - та, которая сорвалась.',
        'Если выбирать место для рыбалки, я бы сел у реки на рассвете. А ты за реку или за озеро?',
        'У меня рыбалка начинается с термоса. С уловом как повезёт, а чай будет точно.'
      ]
    },
    {
      keywords: ['акула', 'акулу', 'акулы', 'акул', 'акуле', 'акулах', 'акулами'],
      replies: [
        'Первую встречу с акулой я бы устроил через стекло океанариума. А ты бы решился на погружение?',
        'Если снимать фильм про акул, я бы оставил шум воды. Страшную музыку мы и так все помним.',
        'В океанариуме я бы первым делом пошёл к акулам. Здорово смотреть, как они проплывают прямо над головой.'
      ]
    },
    {
      keywords: ['крокодил', 'крокодилы', 'крокодилов', 'крокодиле', 'крокодилах', 'аллигатор', 'аллигаторы'],
      replies: [
        'За крокодилом я бы наблюдал с берега в бинокль. Особенно если над водой видны одни глаза.',
        'В кино с крокодилом я всегда слежу за брёвнами. У одного обязательно окажутся глаза.',
        'У крокодила всегда такой вид, будто это он пришёл посмотреть на посетителей.'
      ]
    }
  ];
  let activeRecorder = null;

  chatForm.addEventListener('submit', sendTextMessage);
  chatInput.disabled = false;
  sendButton.disabled = false;

  if (keywordDetails) {
    const keywordSummary = keywordDetails.querySelector('summary');
    const keywordList = keywordDetails.querySelector('ul');
    const keywordExamples = [];
    for (const group of replyGroups) {
      keywordExamples.push(group.keywords[0]);
      const item = document.createElement('li');
      item.textContent = group.keywords.join(', ');
      keywordList.appendChild(item);
    }
    keywordSummary.textContent = 'Ключевые слова — ' + keywordExamples.join(', ');
    keywordDetails.hidden = false;
  }

  if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder) {
    voiceButton.addEventListener('click', recordVoiceMessage);
    voiceButton.disabled = false;
  } else {
    chatStatus.textContent = 'Запись голоса недоступна в этом браузере.';
  }

  if (window.L) {
    const miem = [55.8034302, 37.4099802];
    mapElement.hidden = false;
    const map = L.map(mapElement, { scrollWheelZoom: false }).setView(miem, 15);
    const tileLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19
    });
    tileLayer.on('tileerror', function (event) {
      const tile = event.tile;
      const retryCount = Number(tile.dataset.retryCount || 0);
      if (retryCount >= 2) {
        return;
      }

      const tileUrl = new URL(tile.src);
      const subdomains = 'abc';
      const subdomain = subdomains.indexOf(tileUrl.hostname[0]);
      tileUrl.hostname = subdomains[(subdomain + 1) % subdomains.length] + '.tile.openstreetmap.org';
      tile.dataset.retryCount = retryCount + 1;
      tile.src = tileUrl.href;
    });
    tileLayer.addTo(map);
    L.marker(miem, { alt: 'МИЭМ НИУ ВШЭ' }).addTo(map).bindPopup('МИЭМ НИУ ВШЭ');
  } else {
    mapStatus.hidden = false;
  }

  function addMessage(author, content) {
    const message = document.createElement('div');
    const name = document.createElement('strong');
    const body = document.createElement('div');
    message.className = 'chat-message';
    if (author === visitorName) {
      message.classList.add('user-message');
    }
    name.textContent = author;
    body.appendChild(content);
    message.appendChild(name);
    message.appendChild(body);
    chatLog.appendChild(message);
    chatLog.scrollTop = chatLog.scrollHeight;
  }

  function sendTextMessage(event) {
    event.preventDefault();
    const message = chatInput.value.trim();
    if (!message) {
      chatInput.focus();
      return;
    }

    addMessage(visitorName, document.createTextNode(message));
    chatInput.value = '';
    chatInput.focus();

    const words = message.toLowerCase().split(/[^а-яёa-z0-9]+/);
    const options = [];
    for (const group of replyGroups) {
      if (group.keywords.some(function (keyword) { return words.indexOf(keyword) !== -1; })) {
        for (const reply of group.replies) {
          if (reply !== group.lastReply) {
            options.push({ group, reply });
          }
        }
      }
    }
    if (options.length > 0) {
      const selected = options[Math.floor(Math.random() * options.length)];
      selected.group.lastReply = selected.reply;
      addMessage('Командир Этого Сайта', document.createTextNode(selected.reply));
    }
  }

  async function recordVoiceMessage() {
    voiceButton.disabled = true;
    if (activeRecorder) {
      chatStatus.textContent = 'Добавляю запись в чат…';
      if (activeRecorder.state !== 'inactive') {
        activeRecorder.stop();
      }
      return;
    }

    chatStatus.textContent = 'Разрешите доступ к микрофону для записи.';
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks = [];

      recorder.addEventListener('dataavailable', function (event) {
        if (event.data.size > 0) {
          chunks.push(event.data);
        }
      });

      recorder.addEventListener('stop', function () {
        if (activeRecorder !== recorder) {
          return;
        }
        if (chunks.length === 0) {
          finishRecording(stream, 'Запись пуста. Попробуйте ещё раз.');
          return;
        }

        const recording = new Blob(chunks, { type: recorder.mimeType || chunks[0].type });
        const audio = document.createElement('audio');
        audio.controls = true;
        audio.setAttribute('aria-label', 'Ваше голосовое сообщение');
        audio.src = URL.createObjectURL(recording);
        addMessage(visitorName, audio);
        finishRecording(stream, 'Голосовое сообщение добавлено в чат.');
      });

      recorder.addEventListener('error', function () {
        finishRecording(stream, 'Запись не удалась. Попробуйте ещё раз.');
      });

      recorder.start();
      activeRecorder = recorder;
      voiceButton.textContent = 'Остановить и отправить';
      voiceButton.disabled = false;
      chatStatus.textContent = 'Идёт запись…';
    } catch (error) {
      let message = 'Не удалось начать запись. Проверьте микрофон.';
      if (error.name === 'NotAllowedError') {
        message = 'Доступ к микрофону не предоставлен. Разрешите его в браузере и попробуйте ещё раз.';
      }
      finishRecording(stream, message);
    }
  }

  function finishRecording(stream, message) {
    if (stream) {
      for (const track of stream.getTracks()) {
        track.stop();
      }
    }
    activeRecorder = null;
    voiceButton.textContent = 'Записать голосовое';
    voiceButton.disabled = false;
    chatStatus.textContent = message;
  }
};
