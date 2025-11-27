import { QRCodeSVG } from 'qrcode.react'
import { Smartphone, Download } from 'lucide-react'
import { motion } from 'framer-motion'

function QRCodePage() {
  const appUrl = `${window.location.origin}`

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-dark-900 via-purple-900/20 to-dark-900">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="glass rounded-3xl p-8 md:p-12 max-w-2xl w-full text-center"
      >
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <Smartphone className="w-16 h-16 mx-auto mb-6 text-primary-400" />
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-primary-400 to-purple-400 bg-clip-text text-transparent">
            Virtual Cocktail Menu
          </h1>
          <p className="text-xl text-gray-300 mb-8">
            Scan the QR code to access our virtual bartender drink menu
          </p>
        </motion.div>

        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.4, type: "spring", stiffness: 200 }}
          className="flex justify-center mb-8"
        >
          <div className="glass-strong p-6 rounded-2xl">
            <QRCodeSVG
              value={appUrl}
              size={256}
              level="H"
              includeMargin={true}
              fgColor="#ffffff"
              bgColor="transparent"
            />
          </div>
        </motion.div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="space-y-4"
        >
          <div className="flex items-center justify-center gap-2 text-gray-300">
            <Download className="w-5 h-5" />
            <span>Install as app for the best experience</span>
          </div>
          <p className="text-sm text-gray-400">
            Point your camera at the code above
          </p>
        </motion.div>
      </motion.div>
    </div>
  )
}

export default QRCodePage

