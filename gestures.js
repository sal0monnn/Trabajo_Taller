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
 
  function dist(a, b) {
    return Math.hypot(a.x - b.x, a.y - b.y);
  }
 
  function extended(lm, tip, pip) {
    return dist(lm[tip], lm[0]) > dist(lm[pip], lm[0]) * 1.05;
  }
 
  function classify(lm) {
    var size = dist(lm[0], lm[9]) || 1;
    var up = [extended(lm, 8, 6), extended(lm, 12, 10), extended(lm, 16, 14), extended(lm, 20, 18)];
    var count = up.filter(Boolean).length;
    var others = up[1] || up[2] || up[3];
    if (dist(lm[4], lm[8]) / size < 0.32 && others) return 'PINZA';
    if (count === 0) return 'PUÑO';
    if (count >= 3) return 'PALMA';
    return 'NONE';
  }
 
  var STABLE_FRAMES = 4;
  var SWIPE_WINDOW = 450;
  var SWIPE_COOLDOWN = 800;
 
  function createRecognizer() {
    var pose = 'NONE';
    var candidate = 'NONE';
    var streak = 0;
    var trail = [];
    var lastSwipe = 0;
 
    function update(lm, now) {
      var raw = lm ? classify(lm) : 'NONE';
      if (raw === candidate) {
        streak += 1;
      } else {
        candidate = raw;
        streak = 1;
      }
      if (streak >= STABLE_FRAMES) pose = candidate;
      var swipe = null;
      if (lm && pose === 'PALMA') {
        var cx = 1 - (lm[0].x + lm[5].x + lm[9].x + lm[13].x + lm[17].x) / 5;
        var cy = (lm[0].y + lm[5].y + lm[9].y + lm[13].y + lm[17].y) / 5;
        trail.push({ t: now, x: cx, y: cy });
        while (trail.length && now - trail[0].t > SWIPE_WINDOW) trail.shift();
        if (now - lastSwipe > SWIPE_COOLDOWN && trail.length > 4) {
          var dx = cx - trail[0].x;
          var dy = cy - trail[0].y;
          if (Math.abs(dx) > 0.22 && Math.abs(dx) > Math.abs(dy) * 1.8) swipe = dx < 0 ? 'left' : 'right';
          else if (Math.abs(dy) > 0.2 && Math.abs(dy) > Math.abs(dx) * 1.8) swipe = dy < 0 ? 'up' : 'down';
          if (swipe) {
            lastSwipe = now;
            trail = [];
          }
        }
      } else {
        trail = [];
      }
      return { pose: pose, swipe: swipe };
    }
 
    return { update: update };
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
    var lastTime = -1;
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
          return build(mod, fileset, 'GPU').catch(function () {
            return build(mod, fileset, 'CPU');
          });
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
      if (video.currentTime === lastTime) return lastResult;
      lastTime = video.currentTime;
      var result = landmarker.detectForVideo(video, now);
      lastResult = result.landmarks && result.landmarks.length ? result.landmarks[0] : null;
      return lastResult;
    }
 
    function reset() {
      lastTime = -1;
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
    createRecognizer: createRecognizer,
    Smoothed: Smoothed,
    createTracker: createTracker
  };
})();
 