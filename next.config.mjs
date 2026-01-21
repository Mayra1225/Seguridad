/** @type {import('next').NextConfig} */
const nextConfig = {
    experimental: {
        turbo: false, // Desactiva Turbopack
    },
    webpack(config) {
        config.devtool = false // Evita errores de source maps
        return config
    },
}

export default nextConfig
