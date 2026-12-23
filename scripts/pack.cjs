// Assemble a portable demo without a web server, network calls or npm packages.
const fs=require('node:fs'),path=require('node:path')
const root=path.resolve(__dirname,'..')
const dir=path.join(root,'plugin/panel')
const read=file=>fs.readFileSync(path.join(dir,file),'utf8')
const file=read('index.html')
const portable=file.replace('<link rel="stylesheet" href="type.css">','')
  .replace('<link rel="stylesheet" href="letters.css">','')
  .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+'/* '+read('Alegreya-LICENSE.txt')+' */'+read('type.css')+read('letters.css')+read('style.css')+'</style>')
  .replace(/<script src="([a-z]+\.js)"><\/script>/g,(_,name)=>{
    const source=read(name).replaceAll('</script>', '<\\/script>')
    return '<script>'+source+'</script>'
  })
if(/<(script|link|img) [^>]*(src|href)=/.test(portable))throw Error('Unexpected external resource')
fs.writeFileSync(path.join(root,'camerata.html'),portable)
console.log('camerata.html · '+Math.round(Buffer.byteLength(portable)/1024)+' KiB')
