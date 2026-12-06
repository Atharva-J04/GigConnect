let imageKitClientPromise;

const getImageKitClient = async () => {
    if (!process.env.IMAGEKIT_PRIVATE_KEY) {
        throw new Error('IMAGEKIT_PRIVATE_KEY is missing from backend .env');
    }

    if (!imageKitClientPromise) {
        imageKitClientPromise = import('@imagekit/nodejs').then(({ default: ImageKit }) => {
            return new ImageKit({
                privateKey: process.env.IMAGEKIT_PRIVATE_KEY
            });
        });
    }

    return imageKitClientPromise;
};

const uploadPrivateDocument = async (file, fileName) => {
    const imagekit = await getImageKitClient();

    return imagekit.files.upload({
        file: file.buffer.toString('base64'),
        fileName,
        folder: '/gig-worker-verification',
        useUniqueFileName: true,
        isPrivateFile: true
    });
};

const generateSignedDocumentUrl = async (filePath) => {
    if (!process.env.IMAGEKIT_URL_ENDPOINT) {
        throw new Error('IMAGEKIT_URL_ENDPOINT is missing from backend .env');
    }

    const imagekit = await getImageKitClient();

    return imagekit.helper.buildSrc({
        urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT,
        src: filePath,
        signed: true,
        expiresIn: 300
    });
};

module.exports = {
    uploadPrivateDocument,
    generateSignedDocumentUrl
};
