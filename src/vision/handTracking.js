import {
    HandLandmarker,
    FilesetResolver
} from "@mediapipe/tasks-vision";

import {
    recognizeGesture,
    getHandPosition
} from "./gestures.js";


const MODEL_URL =
    "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";


const CONNECTIONS = [

    [0, 1], [1, 2], [2, 3], [3, 4],

    [0, 5], [5, 6], [6, 7], [7, 8],

    [5, 9], [9, 10], [10, 11], [11, 12],

    [9, 13], [13, 14], [14, 15], [15, 16],

    [13, 17], [17, 18], [18, 19], [19, 20],

    [0, 17]

];


export async function startHandTracking(
    video,
    canvas,
    onUpdate
) {

    const vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
    );


    const handLandmarker = await HandLandmarker.createFromOptions(
        vision,
        {

            baseOptions: {
                modelAssetPath: MODEL_URL,
                delegate: "GPU"
            },

            runningMode: "VIDEO",

            numHands: 1

        }
    );


    const ctx = canvas.getContext("2d");

    let lastVideoTime = -1;

    let previousFrame = performance.now();


    // MATCH CANVAS TO SCREEN

    function resizeCanvas() {

        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        canvas.width = Math.round(window.innerWidth * dpr);

        canvas.height = Math.round(window.innerHeight * dpr);

    }


    resizeCanvas();

    window.addEventListener("resize", resizeCanvas);


    // CALCULATE CAMERA CROPPING

    function getCoordinates(point) {

        const videoWidth = video.videoWidth;

        const videoHeight = video.videoHeight;

        const screenWidth = canvas.width;

        const screenHeight = canvas.height;


        const scale = Math.max(

            screenWidth / videoWidth,

            screenHeight / videoHeight

        );


        const renderedWidth = videoWidth * scale;

        const renderedHeight = videoHeight * scale;


        const offsetX = (screenWidth - renderedWidth) / 2;

        const offsetY = (screenHeight - renderedHeight) / 2;


        return {

            x: point.x * renderedWidth + offsetX,

            y: point.y * renderedHeight + offsetY

        };

    }


    // DRAW HAND CONNECTIONS

    function drawHand(landmarks) {

        ctx.strokeStyle = "#00E5FF";

        ctx.lineWidth = 3;

        ctx.shadowBlur = 12;

        ctx.shadowColor = "#00E5FF";


        CONNECTIONS.forEach(([start, end]) => {

            const a = getCoordinates(landmarks[start]);

            const b = getCoordinates(landmarks[end]);


            ctx.beginPath();

            ctx.moveTo(a.x, a.y);

            ctx.lineTo(b.x, b.y);

            ctx.stroke();

        });


        // DRAW LANDMARK POINTS

        landmarks.forEach((point, index) => {

            const position = getCoordinates(point);


            ctx.beginPath();

            ctx.arc(

                position.x,

                position.y,

                index === 8 ? 9 : 5,

                0,

                Math.PI * 2

            );


            ctx.fillStyle =

                index === 8 ? "#FF4FD8" : "#62EAFF";


            ctx.fill();

        });


        ctx.shadowBlur = 0;

    }


    // MAIN LOOP

    function loop() {

        if (

            video.readyState >= 2 &&

            video.currentTime !== lastVideoTime

        ) {

            lastVideoTime = video.currentTime;


            ctx.clearRect(

                0,

                0,

                canvas.width,

                canvas.height

            );


            const results = handLandmarker.detectForVideo(

                video,

                performance.now()

            );


            const hands = results.landmarks;


            const now = performance.now();

            const fps = Math.round(

                1000 / Math.max(now - previousFrame, 1)

            );

            previousFrame = now;


            if (hands.length > 0) {

                const hand = hands[0];

                drawHand(hand);


                onUpdate({

                    detected: true,

                    gesture: recognizeGesture(hand),

                    position: getHandPosition(hand),

                    landmarks: hand,

                    fps

                });

            }

            else {

                onUpdate({

                    detected: false,

                    gesture: "NONE",

                    position: null,

                    landmarks: null,

                    fps

                });

            }

        }


        requestAnimationFrame(loop);

    }


    loop();


    return handLandmarker;

}