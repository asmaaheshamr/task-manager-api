import multer from 'multer';


// Configure storage  
// المكان
export const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, `${Date.now()}-${file.originalname}`);
    },
});



// File filter
// مسموح لصوره ولا لا 
export const fileFilter = (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];
    // console.log("File type:", file.mimetype);
    if(allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    }else {
        cb(new Error('Only .jpeg, .jpg and .png formats are allowed'), false);
    }
};

const upload = multer({ storage, fileFilter });

export default upload;