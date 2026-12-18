import { spawnSync } from 'node:child_process'
const master = '.review/master-4k.mp4'
function encode(...args) {
  const result = spawnSync('ffmpeg', ['-v','error','-y','-i',master,...args], {stdio:'inherit',windowsHide:true})
  if (result.status !== 0) throw result.error || Error('FFmpeg export failed')
}
const common = ['-c:v','h264_nvenc','-preset','p6','-profile:v','high','-level:v','5.1','-g','60','-pix_fmt','yuv420p','-movflags','+faststart','-c:a','copy']
if(!process.argv.includes('--movie-only')) {
  encode(...common,'-rc','vbr','-cq','17','-b:v','12500k','-maxrate','18500k','-bufsize','26000k','-rc-lookahead','24','-multipass','fullres','.review/web-4k.mp4')
  console.log('Encoded web film')
}
if(!process.argv.includes('--web-only')) {
  encode('-i','.review/titles-4k.mov','-filter_complex',
    '[0:v]tpad=stop_mode=clone:stop_duration=14[base];[base][1:v]overlay=shortest=1:format=yuv420[out]',
    '-map','[out]','-map','0:a',...common,'-rc','constqp','-qp','15','Simar - 4K.mp4')
  console.log('Encoded full movie')
}
