const startBtn = document.getElementById('startBtn');
const stopBtn = document.getElementById('stopBtn');
const previewVideo = document.getElementById('preview');
const downloadLink = document.getElementById('downloadLink');

let mediaRecorder;
let recordedChunks = [];
let stream;

// 録画開始ボタンが押された時の処理
startBtn.addEventListener('click', async () => {
    try {
        // 画面共有の許可をユーザーに求め、ストリームを取得
        stream = await navigator.mediaDevices.getDisplayMedia({
            video: true,
            audio: true // PCのシステム音声を含める場合はtrue（ブラウザ環境によります）
        });

        // プレビュー画面に映像を映す
        previewVideo.srcObject = stream;

        // 録画の準備
        mediaRecorder = new MediaRecorder(stream, { mimeType: 'video/webm' });

        // データが生成されるたびに配列に保存
        mediaRecorder.ondataavailable = (event) => {
            if (event.data.size > 0) {
                recordedChunks.push(event.data);
            }
        };

        // 録画が終了した時の処理
        mediaRecorder.onstop = () => {
            // 保存したデータをWebM形式の動画ファイル（Blob）に変換
            const blob = new Blob(recordedChunks, { type: 'video/webm' });
            recordedChunks = []; // 初期化
            
            // ダウンロードリンクを生成
            const url = URL.createObjectURL(blob);
            downloadLink.href = url;
            downloadLink.download = `recording_${new Date().getTime()}.webm`;
            downloadLink.style.display = 'inline-block';
        };

        // 録画スタート
        mediaRecorder.start();

        // ボタンの表示切り替え
        startBtn.disabled = true;
        stopBtn.disabled = false;
        downloadLink.style.display = 'none';

        // ユーザーがブラウザ標準の「共有を停止」を押した時の処理
        stream.getVideoTracks()[0].onended = () => {
            stopRecording();
        };

    } catch (err) {
        console.error("エラーが発生しました: ", err);
        alert("画面の共有がキャンセルされたか、エラーが発生しました。");
    }
});

// 録画停止ボタンが押された時の処理
stopBtn.addEventListener('click', () => {
    stopRecording();
});

// 録画停止の共通関数
function stopRecording() {
    if (mediaRecorder && mediaRecorder.state !== "inactive") {
        mediaRecorder.stop();
    }
    if (stream) {
        // カメラ/マイク/画面共有へのアクセスを完全にオフにする
        stream.getTracks().forEach(track => track.stop());
    }
    previewVideo.srcObject = null;
    startBtn.disabled = false;
    stopBtn.disabled = true;
}