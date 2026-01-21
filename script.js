// HTMLの要素を取得
const localVideo = document.getElementById('local-video');
const remoteVideo = document.getElementById('remote-video');
const callButton = document.getElementById('call-button');
const statusText = document.getElementById('status');

// 1. 最初に合言葉を決める
const SECRET_KEY = prompt("合言葉（共通の秘密の言葉）を入力してください", "himitsu123");

if (!SECRET_KEY) {
    alert("合言葉がないと繋がらないよ！再読み込みしてね。");
} else {
    // 2. PeerJSの起動（PCとスマホで役割を分ける）
    // PCは「-host」、スマホは「-guest」を末尾に自動でつける
    const isMobile = /iPhone|iPad|Android/i.test(navigator.userAgent);
    const myId = isMobile ? SECRET_KEY + "-guest" : SECRET_KEY + "-host";
    const peer = new Peer(myId);

    statusText.innerText = "あなたのID: " + myId + "（待機中...）";

    // 3. START CALL ボタンを押した時の処理
    callButton.onclick = () => {
        statusText.innerText = "カメラを起動中...";

        // ボタンが押されたこの瞬間にカメラをリクエストする（iPhone対策）
        navigator.mediaDevices.getUserMedia({ video: true, audio: true })
            .then(stream => {
                localVideo.srcObject = stream;
                statusText.innerText = "接続を試みています...";

                if (isMobile) {
                    // スマホ（Guest）からPC（Host）へ電話をかける
                    const call = peer.call(SECRET_KEY + "-host", stream);
                    setupCallEvents(call);
                } else {
                    // PC側は特に何もしない（待機のみ、またはスマホがいればかける）
                    alert("PC側は待機中です。スマホの[START CALL]を押してね！");
                }
            })
            .catch(err => {
                console.error("カメラエラー:", err);
                statusText.innerText = "エラー: カメラを許可してください";
            });
    };

    // 4. 着信時の処理（PC側が電話を受けた時）
    peer.on('call', call => {
        navigator.mediaDevices.getUserMedia({ video: true, audio: true })
            .then(stream => {
                localVideo.srcObject = stream;
                call.answer(stream); // 自分の映像を返して通話開始
                setupCallEvents(call);
            });
    });

    // 5. 相手の映像が届いた時の処理
    function setupCallEvents(call) {
        call.on('stream', remoteStream => {
            remoteVideo.srcObject = remoteStream;
            statusText.innerText = "通話中！";
        });
    }
}