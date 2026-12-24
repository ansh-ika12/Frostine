import './style.css';

import { startHandTracking } from './vision/handTracking.js';

import { Hologram } from './effects/hologram.js';


document.querySelector('#app').innerHTML = `

<main class="aether-screen">

    <video id="webcam" autoplay playsinline muted></video>

    <canvas id="handCanvas"></canvas>

    <div class="screen-overlay"></div>

    <header class="topbar">

        <div class="brand">
            ✧ FROSTINE
        </div>

        <div class="system-status">
            <span class="status-dot" id="statusDot"></span>
            <span id="cameraStatus">CAMERA OFFLINE</span>
        </div>

    </header>


    <section class="center-content" id="welcomeScreen">

        <div class="main-symbol">❄</div>

        <h1>MERRY <span>CHRISTMAS</span></h1>

        <p>Wanna see some Christmas magic?</p>

        <button id="cameraBtn" class="start-btn">
            ACTIVATE FROSTINE →
        </button>

    </section>


    <div class="tracking-hud">

        <div class="hud-label">TRACKING SYSTEM</div>

        <div class="hud-value" id="tracking">WAITING</div>

        <div class="hud-divider"></div>

        <div class="hud-label">CURRENT GESTURE</div>

        <div class="hud-value" id="gesture">NONE</div>

    </div>


    <div class="bottom-info">

        <div class="live-indicator">
            <span></span> LIVE FEED
        </div>

        <h2 id="effectTitle">CHRISTMAS MAGIC</h2>

        <p id="effectDescription">Activate your camera to begin.</p>

    </div>


    <div class="performance-hud">

        <span>RENDER PERFORMANCE</span>

        <strong id="fps">-- FPS</strong>

    </div>


    <div id="errorMessage"></div>

    <footer>FROSTINE © 2026 <span>POWERED BY COMPUTER VISION</span></footer>

</main>

`;


const video = document.querySelector('#webcam');

const cameraBtn = document.querySelector('#cameraBtn');

let cameraStream = null;

let hologram = null;

let trackingStarted = false;


const descriptions = {

    PINCH: [
        'ENERGY GENERATION',
        'Your fingertips are creating a light thread.'
    ],

    OPEN_PALM: [
        'CRYSTAL GENERATION',
        'Growing a holographic snowflake.'
    ],

    FIST: [
        'PARTICLE DESTRUCTION',
        'Energy released into the atmosphere.'
    ],

    INDEX: [
        'MAGIC WRITING',
        'Ready to write in the air.'
    ],

    HAND_DETECTED: [
        'ENERGY DETECTED',
        'Your hand is interacting with Frostine.'
    ],

    NONE: [
        'SEARCHING...',
        'Show your hand to begin.'
    ]

};


cameraBtn.addEventListener('click', async () => {

    if (trackingStarted) return;

    try {

        cameraBtn.disabled = true;

        cameraBtn.textContent = 'INITIALIZING...';

        cameraStream = await navigator.mediaDevices.getUserMedia({

            video: {
                width: { ideal: 1920 },
                height: { ideal: 1080 },
                facingMode: 'user'
            },

            audio: false

        });


        video.srcObject = cameraStream;

        await video.play();


        hologram = new Hologram();


        document.querySelector('#welcomeScreen')
            .classList.add('hidden');

        document.querySelector('.aether-screen')
            .classList.add('camera-active');


        document.querySelector('#cameraStatus')
            .textContent = 'CAMERA ONLINE';

        document.querySelector('#statusDot')
            .classList.add('active');


        await startHandTracking(

            video,

            document.querySelector('#handCanvas'),

            (data) => {

                hologram.update(data);


                document.querySelector('#tracking')
                    .textContent = data.detected
                    ? 'ACTIVE'
                    : 'SEARCHING';


                document.querySelector('#gesture')
                    .textContent = data.gesture;


                document.querySelector('#fps')
                    .textContent = `${data.fps} FPS`;


                const description =
                    descriptions[data.gesture] || descriptions.NONE;


                document.querySelector('#effectTitle')
                    .textContent = description[0];

                document.querySelector('#effectDescription')
                    .textContent = description[1];

            }

        );


        trackingStarted = true;

        cameraBtn.textContent = 'FROSTINE ACTIVE';

    }

    catch (error) {

        console.error(error);

        cameraBtn.disabled = false;

        cameraBtn.textContent = 'RETRY ACTIVATION';

        document.querySelector('#errorMessage')
            .textContent = error.message;

    }

});


window.addEventListener('beforeunload', () => {

    if (cameraStream) {

        cameraStream.getTracks().forEach(track => track.stop());

    }

});