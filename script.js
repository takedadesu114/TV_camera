let localStream;
let peer;
let guestPeer;

const localVideo = document.getElementById('local-video');
const remoteVideo = document.getElementById('remote-video');
const callButton = document.getElementById('call-button');
const statusText = document.getElementById('status');

// 1. ページ読み込み時に合言葉を入力させる
const SECRET_KEY = window.prompt("秘密の合言葉を決めてください\n（PCとスマホで同じ言葉を入力）");

if (!SECRET_KEY) {
    statusText.innerText = "合言葉を入力してリロードしてください。";
} else {
    statusText.innerText = `合言葉: ${SECRET_KEY} で待機中...`;
    
    // ホスト（着信側）としてPeerを作成
    peer = new Peer(SECRET_KEY + "-host");
    // ゲスト（発信側）としてPeerを作成
    guestPeer = new Peer(SECRET_KEY + "-guest");

    // カメラ映像を取得
    navigator.mediaDevices.getUserMedia({ video: true, audio: true })
        .then(stream => {
            localStream = stream;
            localVideo.srcObject = stream;
        });

    // 着信処理
    peer.on('call', (call) => {
        statusText.innerText = "通話中...";
        call.answer(localStream);
        call.on('stream', stream => {
            remoteVideo.srcObject = stream;
        });
    });
}

// 通話開始ボタン
callButton.onclick = () => {
    if (!localStream) return;
    statusText.innerText = "接続しています...";
    const call = guestPeer.call(SECRET_KEY + "-host", localStream);
    
    call.on('stream', stream => {
        statusText.innerText = "通話中...";
        remoteVideo.srcObject = stream;
    });
};