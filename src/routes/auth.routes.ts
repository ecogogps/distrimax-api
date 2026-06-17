import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';

const router = Router();

// Public routes
router.post('/register', AuthController.register);
router.post('/login', AuthController.login);
router.post('/forgot-password', AuthController.forgotPassword);
router.post('/reset-password', AuthController.resetPassword);

// Debug endpoint (temporary)
router.post('/debug-token', (req: Request, res: Response) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader) {
    return res.json({ 
      error: 'No authorization header',
      headers: req.headers 
    });
  }
  
  const token = authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : authHeader;
  
  try {
    // Try to decode without verification first
    const decoded = jwt.decode(token);
    
    // Now try to verify
    let verified;
    let verifyError;
    try {
      verified = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    } catch (err) {
      verifyError = err as Error;
    }
    
    res.json({
      authHeader,
      token: token.substring(0, 20) + '...',
      tokenLength: token.length,
      decoded,
      verified: verified ? 'OK' : 'FAILED',
      verifyError: verifyError?.message,
      jwtSecret: process.env.JWT_SECRET ? 'SET' : 'NOT SET'
    });
  } catch (error) {
    res.json({ 
      error: 'Failed to decode token',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Protected routes
router.get('/profile', authenticate, AuthController.getProfile);
router.post('/logout', authenticate, AuthController.logout);

export default router;
