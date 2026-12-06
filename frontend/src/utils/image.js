// Baca file gambar lalu kecilkan (maks. 480px) menjadi data URL JPEG supaya ringan disimpan di database.
export const readImage = (file, max = 480) =>
  new Promise((resolve, reject) => {
    if (!file || !/^image\/(png|jpe?g|webp)$/.test(file.type)) {
      reject(new Error('File harus berupa gambar PNG, JPG, atau WEBP.'))
      return
    }
    const rd = new FileReader()
    rd.onerror = () => reject(new Error('Gagal membaca file.'))
    rd.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('File gambar tidak bisa dibuka.'))
      img.onload = () => {
        const sc = Math.min(1, max / Math.max(img.width, img.height))
        const cv = document.createElement('canvas')
        cv.width = Math.max(1, Math.round(img.width * sc))
        cv.height = Math.max(1, Math.round(img.height * sc))
        const ctx = cv.getContext('2d')
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(0, 0, cv.width, cv.height)
        ctx.drawImage(img, 0, 0, cv.width, cv.height)
        resolve(cv.toDataURL('image/jpeg', 0.82))
      }
      img.src = rd.result
    }
    rd.readAsDataURL(file)
  })
