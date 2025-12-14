import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
    nombre: { 
        type: String, 
        required: true 
    },
    email: { 
        type: String, 
        required: true, 
        unique: true 
    },
    googleId: { 
        type: String, 
        unique: true, 
        sparse: true 
    },
    provider: { 
        type: String, 
        enum: ['google', 'local'], 
        default: 'google' 
    },
    rol: { 
        type: String, 
        enum: ['admin', 'dispatcher'], 
        default: 'dispatcher' 
    },
    avatar: { 
        type: String 
    },
    createdAt: { 
        type: Date, 
        default: Date.now 
    }
}, { 
    timestamps: true 
});

export default mongoose.model('User', userSchema);