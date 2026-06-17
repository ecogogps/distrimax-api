import express, { Router } from 'express';
import { AddressController } from '../controllers/address.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router: Router = express.Router();

// Protect all address routes
router.use(authenticate);

// Get all addresses for the authenticated user
router.get('/', AddressController.getAllAddresses);

// Get address by ID
router.get('/:id', AddressController.getAddressById);

// Create a new address
router.post('/', AddressController.createAddress);

// Update an address
router.put('/:id', AddressController.updateAddress);

// Delete an address
router.delete('/:id', AddressController.deleteAddress);

// Set address as default
router.put('/:id/default', AddressController.setDefaultAddress);

export default router;
