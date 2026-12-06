(function () {
  var COLORS = {
    gordo: '#ff0000',
    indice: '#ffa500',
    medio: '#ffff00',
    anular: '#00ff00',
    'meñique': '#0000ff',
    'muñeca': '#ffffff'
  };

  var CONNECTIONS = {
    gordo: [[0, 1], [1, 2], [2, 3], [3, 4]],
    indice: [[0, 5], [5, 6], [6, 7], [7, 8]],
    medio: [[0, 9], [9, 10], [10, 11], [11, 12]],
    anular: [[0, 13], [13, 14], [14, 15], [15, 16]],
    'meñique': [[0, 17], [17, 18], [18, 19], [19, 20]]
  };

  var FINGER_OF_POINT = {};
  Object.keys(CONNECTIONS).forEach(function (finger) {
    CONNECTIONS[finger].forEach(function (pair) {
      FINGER_OF_POINT[pair[0]] = finger;
      FINGER_OF_POINT[pair[1]] = finger;
    });
  });
  FINGER_OF_POINT[0] = 'muñeca';

  var TIPS = [4, 8, 12, 16, 20];
  var KNUCKLES = [3, 6, 10, 14, 18];

  function fingersUp(lm) {
    return TIPS.map(function (tip, i) {
      return lm[tip].y < lm[KNUCKLES[i]].y ? 1 : 0;
    });
  }

  function pinch(lm) {
    return Math.hypot(lm[4].x - lm[8].x, lm[4].y - lm[8].y);
  }

  function sum(list) {
    return list.reduce(function (a, b) {
      return a + b;
    }, 0);
  }

  function recognize(lm) {
    var up = fingersUp(lm);
    var distance = pinch(lm);
    var total = sum(up);
    var rest = sum(up.slice(1));
    if (up[1] === 1 && up[2] === 1 && rest === 2) return { name: 'SWAP_HORIZONTAL', pixel: 8 };
    if (up[1] === 1 && rest === 1) return { name: 'SWAP_VERTICAL', pixel: 8 };
    if (distance < 0.05) return { name: 'PINZA', pixel: 1 };
    if (total >= 4) return { name: 'ABIERTA', pixel: 25 };
    return { name: '—', pixel: 1 };
  }

  function Smoothed(initial, smoothing) {
    this.value = initial;
    this.target = initial;
    this.smoothing = smoothing;
  }

  Smoothed.prototype.update = function () {
    this.value += (this.target - this.value) * this.smoothing;
    return this.value;
  };

  var VISION_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs';
  var WASM_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm';
  var MODEL_URL = 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';

  function createTracker() {
    var landmarker = null;
    var loading = null;
    var lastRun = 0;
    var lastStamp = 0;
    var lastResult = null;

    function build(mod, fileset, delegate) {
      return mod.HandLandmarker.createFromOptions(fileset, {
        baseOptions: { modelAssetPath: MODEL_URL, delegate: delegate },
        runningMode: 'VIDEO',
        numHands: 1,
        minHandDetectionConfidence: 0.6,
        minTrackingConfidence: 0.5
      });
    }

    function load() {
      if (loading) return loading;
      loading = import(VISION_URL).then(function (mod) {
        return mod.FilesetResolver.forVisionTasks(WASM_URL).then(function (fileset) {
          return build(mod, fileset, 'CPU');
        });
      }).then(function (instance) {
        landmarker = instance;
      });
      loading.catch(function () {
        loading = null;
      });
      return loading;
    }

    function detect(video, now) {
      if (!landmarker || video.readyState < 2) return lastResult;
      if (now - lastRun < 33) return lastResult;
      lastRun = now;
      lastStamp = Math.max(now, lastStamp + 1);
      try {
        var result = landmarker.detectForVideo(video, lastStamp);
        lastResult = result.landmarks && result.landmarks.length ? result.landmarks[0] : null;
      } catch (err) {
        lastResult = null;
      }
      return lastResult;
    }

    function reset() {
      lastRun = 0;
      lastResult = null;
    }

    return {
      load: load,
      detect: detect,
      reset: reset,
      ready: function () {
        return !!landmarker;
      }
    };
  }

  window.SogliaGestures = {
    COLORS: COLORS,
    CONNECTIONS: CONNECTIONS,
    FINGER_OF_POINT: FINGER_OF_POINT,
    TIPS: TIPS,
    recognize: recognize,
    Smoothed: Smoothed,
    createTracker: createTracker
  };
})();