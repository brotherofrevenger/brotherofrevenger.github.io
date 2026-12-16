window.onload = function () {
  const mapElement = document.getElementById('campus-map');
  const mapStatus = document.getElementById('map-status');
  const chatForm = document.getElementById('chat-form');
  const chatInput = document.getElementById('chat-input');
  const sendButton = document.getElementById('chat-send');
  const voiceButton = document.getElementById('chat-voice');
  const chatLog = document.getElementById('chat-log');
  const chatStatus = document.getElementById('chat-status');
  const visitorName = 'Очередной Пользователь Сайта';
  const replyGroups = [
    {
      keywords: ['привет', 'здравствуй', 'здравствуйте', 'hello'],
      replies: [
        'Привет! Командир на связи. Что обсудим — рыбалку или диких зверей?',
        'Здорово! У тебя есть история про встречу с диким зверем?'
      ]
    },
    {
      keywords: ['змея', 'змеи', 'змею', 'змей', 'змеях', 'змеями', 'уж', 'ужи', 'гадюка', 'гадюки', 'кобра', 'кобры', 'питон', 'питоны'],
      replies: [
        'Из змей я бы выбрал питона героем фильма. Свернулся под корягой, а все думают, что это реквизит.',
        'Увидел бы змею на тропе — остановился бы и дал ей уползти. А ты когда-нибудь встречал змею в лесу?'
      ]
    },
    {
      keywords: ['варан', 'варана', 'вараны', 'варанов', 'варане', 'варанах', 'комодский', 'комодского', 'комодские'],
      replies: [
        'Комодский варан выглядит так, будто его забыли убрать со съёмок фильма про динозавров.',
        'Я бы посмотрел, как живут вараны в природе. Это тот случай, когда хороший зум очень кстати.'
      ]
    },
    {
      keywords: ['охота', 'охоту', 'охоте', 'охоты', 'охотой', 'охотник', 'охотники', 'охотился'],
      replies: [
        'В охотничьих историях мне больше всего нравится ожидание. Сидишь тихо, и вдруг в кустах что-то шуршит.',
        'Мне ближе фотоохота. Представь, каково поймать в кадр лося, который вышел из утреннего тумана.'
      ]
    },
    {
      keywords: ['рыбалка', 'рыбалку', 'рыбалке', 'рыбалки', 'рыба', 'рыбу', 'рыбы', 'улов', 'клёв', 'клев', 'щука', 'окунь'],
      replies: [
        'Самая большая рыба в любой рыбацкой байке — та, которая сорвалась.',
        'Если выбирать место для рыбалки, я бы сел у реки на рассвете. А ты за реку или за озеро?'
      ]
    },
    {
      keywords: ['акула', 'акулу', 'акулы', 'акул', 'акуле', 'акулах', 'акулами'],
      replies: [
        'Первую встречу с акулой я бы устроил через стекло океанариума. А ты бы решился на погружение?',
        'Если снимать фильм про акул, я бы оставил шум воды. Страшную музыку мы и так все помним.'
      ]
    },
    {
      keywords: ['крокодил', 'крокодилы', 'крокодилов', 'крокодиле', 'крокодилах', 'аллигатор', 'аллигаторы'],
      replies: [
        'За крокодилом я бы наблюдал с берега в бинокль. Особенно если над водой видны одни глаза.',
        'В кино с крокодилом я всегда слежу за брёвнами. У одного обязательно окажутся глаза.'
      ]
    }
  ];
  let activeRecorder = null;

  chatForm.addEventListener('submit', sendTextMessage);
  chatInput.disabled = false;
  sendButton.disabled = false;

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
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19
    }).addTo(map);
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
    let replies = [];
    for (const group of replyGroups) {
      if (group.keywords.some(function (keyword) { return words.indexOf(keyword) !== -1; })) {
        replies = replies.concat(group.replies);
      }
    }
    if (replies.length > 0) {
      const reply = replies[Math.floor(Math.random() * replies.length)];
      addMessage('Командир Этого Сайта', document.createTextNode(reply));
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
