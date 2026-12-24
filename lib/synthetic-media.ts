/** Generated picture and tone for WebRTC tests. Never touches a camera or microphone. */
export type SyntheticMedia = { stream: MediaStream; stop: () => void };
export async function createSyntheticMedia(label: string, frequency: number): Promise<SyntheticMedia> {
  const canvas = document.createElement("canvas");
  canvas.width = 480; canvas.height = 270;
  const c = canvas.getContext("2d");
  if (!c || !canvas.captureStream || !window.AudioContext) throw Error("unsupported");
  let n = 0;
  const draw = () => {
    n++;
    c.fillStyle = "#10213f"; c.fillRect(0, 0, 480, 270);
    c.fillStyle = "#c5a064";
    c.beginPath(); c.arc(240, 108 + Math.sin(n / 6) * 5, 42, 0, 7); c.fill();
    c.beginPath(); c.ellipse(240, 232 + Math.sin(n / 6) * 3, 92, 66, 0, Math.PI, 0); c.fill();
    c.fillStyle = "#fff"; c.font = "bold 20px sans-serif"; c.fillText(label, 18, 32);
    c.font = "15px sans-serif"; c.fillText("SYNTHETIC " + n, 18, 254);
  };
  draw();
  const timer = setInterval(draw, 100);
  const stream = canvas.captureStream(10);
  const audio = new AudioContext(), out = audio.createMediaStreamDestination(), tone = audio.createOscillator(), gain = audio.createGain();
  tone.frequency.value = frequency; gain.gain.value = 0.08;
  tone.connect(gain).connect(out); tone.start();
  await audio.resume();
  out.stream.getAudioTracks().forEach(t => stream.addTrack(t));
  return { stream, stop: () => { clearInterval(timer); stream.getTracks().forEach(t => t.stop()); void audio.close().catch(() => {}); } };
}
/** What a peer has actually received, read from WebRTC statistics rather than assumed. */
export type Received = { frames: number; packets: number };
export async function readReceived(pc: RTCPeerConnection): Promise<Received> {
  const r: Received = { frames: 0, packets: 0 };
  (await pc.getStats()).forEach(s => {
    if (s.type === "inbound-rtp" && s.kind === "video") r.frames = s.framesDecoded ?? 0;
    if (s.type === "inbound-rtp" && s.kind === "audio") r.packets = s.packetsReceived ?? 0;
  });
  return r;
}
/**
 * Reports whether a received stream carries an audible signal. It samples the decoded audio because
 * WebRTC energy statistics stay at zero on devices with no audio output.
 */
export function listen(stream: MediaStream): { heard: () => boolean; stop: () => void } {
  const audio = new AudioContext(), meter = audio.createAnalyser(), samples = new Float32Array(meter.fftSize);
  audio.createMediaStreamSource(stream).connect(meter);
  void audio.resume().catch(() => {});
  return { heard: () => { meter.getFloatTimeDomainData(samples); return samples.some(x => Math.abs(x) > 0.005); }, stop: () => void audio.close().catch(() => {}) };
}
