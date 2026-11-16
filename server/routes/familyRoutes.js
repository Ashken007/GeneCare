const express = require('express');
const router = express.Router();
const {
  getFamilyMembers,
  addFamilyMember,
  updateFamilyMember,
  deleteFamilyMember,
  getFamilyTreeData,
} = require('../controllers/familyController');
const { protect } = require('../middleware/auth');

router.get('/members', protect, getFamilyMembers);
router.post('/members', protect, addFamilyMember);
router.put('/members/:id', protect, updateFamilyMember);
router.delete('/members/:id', protect, deleteFamilyMember);
router.get('/tree', protect, getFamilyTreeData);

module.exports = router;
