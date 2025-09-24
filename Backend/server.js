import config from './config/config.js'
import mongoose from 'mongoose'
import app from './express.js'
import { connect } from 'http2'
import template from '../template.js';
// import devBundle from './devBundle.js';
import path from 'path';
const CURRENT_WORKING_DIR = process.cwd();

mongoose.Promise = global.Promise
const connectDB = async () => {
    try {
        const conn = await mongoose.connect(config.mongoUri);
        console.log(`MongoDb Connected: ${config.mongoUri}`)

    } catch (error){
        console.error(`Error: ${error.message}`);
    }
}
connectDB();


app.use((err, req, res, next) => {
 if (err.name === 'UnauthorizedError') {
 res.status(401).json({"error" : err.name + ": " + err.message})
 }else if (err) {
 res.status(400).json({"error" : err.name + ": " + err.message})
 console.log(err)
 }
})



// if (process.env.NODE_ENV === 'development') {
//   devBundle.compile(app);
// }

// app.use('/dist', express.static(path.join(CURRENT_WORKING_DIR, 'dist')));

app.get('/', (req, res) => {
  res.status(200).send(template());
});

app.listen(config.port, (err)=> {
    if (err) {
     console.log(err)
     }
    console.info('Server started on port %s.', config.port)

})