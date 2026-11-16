const FamilyMember = require('../models/FamilyMember');
const Patient = require('../models/Patient');

// Helper to determine patient ID from request
const getPatientIdFromReq = async (req) => {
  if (req.query.patientId || req.params.patientId) {
    return req.query.patientId || req.params.patientId;
  }
  const patient = await Patient.findOne({ user: req.user._id });
  return patient ? patient._id : null;
};

// @desc    Get family members for a patient
// @route   GET /api/family-members
// @access  Private
const getFamilyMembers = async (req, res) => {
  try {
    const patientId = await getPatientIdFromReq(req);
    if (!patientId) {
      return res.status(400).json({ success: false, message: 'Patient reference required' });
    }

    const familyMembers = await FamilyMember.find({ patient: patientId }).sort({ createdAt: -1 });

    return res.json({ success: true, count: familyMembers.length, familyMembers });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Add family member
// @route   POST /api/family-members
// @access  Private (Patient / Counselor)
const addFamilyMember = async (req, res) => {
  try {
    const { name, relationship, gender, age, livingStatus, healthConditions, geneticConditions, notes } = req.body;

    const patientId = await getPatientIdFromReq(req);
    if (!patientId) {
      return res.status(400).json({ success: false, message: 'Patient profile not found' });
    }

    const familyMember = await FamilyMember.create({
      patient: patientId,
      name,
      relationship,
      gender: gender || 'Other',
      age: age ? Number(age) : null,
      livingStatus: livingStatus || 'Living',
      healthConditions: Array.isArray(healthConditions) ? healthConditions : (healthConditions ? healthConditions.split(',').map(s => s.trim()) : []),
      geneticConditions: Array.isArray(geneticConditions) ? geneticConditions : (geneticConditions ? geneticConditions.split(',').map(s => s.trim()) : []),
      notes: notes || '',
    });

    return res.status(201).json({ success: true, message: 'Family member added', familyMember });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update family member
// @route   PUT /api/family-members/:id
// @access  Private
const updateFamilyMember = async (req, res) => {
  try {
    const familyMember = await FamilyMember.findById(req.params.id);
    if (!familyMember) {
      return res.status(404).json({ success: false, message: 'Family member record not found' });
    }

    const fields = ['name', 'relationship', 'gender', 'age', 'livingStatus', 'notes'];
    fields.forEach(field => {
      if (req.body[field] !== undefined) familyMember[field] = req.body[field];
    });

    if (req.body.healthConditions !== undefined) {
      familyMember.healthConditions = Array.isArray(req.body.healthConditions)
        ? req.body.healthConditions
        : req.body.healthConditions.split(',').map(s => s.trim());
    }

    if (req.body.geneticConditions !== undefined) {
      familyMember.geneticConditions = Array.isArray(req.body.geneticConditions)
        ? req.body.geneticConditions
        : req.body.geneticConditions.split(',').map(s => s.trim());
    }

    await familyMember.save();
    return res.json({ success: true, message: 'Family member updated', familyMember });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete family member
// @route   DELETE /api/family-members/:id
// @access  Private
const deleteFamilyMember = async (req, res) => {
  try {
    const familyMember = await FamilyMember.findById(req.params.id);
    if (!familyMember) {
      return res.status(404).json({ success: false, message: 'Family member not found' });
    }
    await familyMember.deleteOne();
    return res.json({ success: true, message: 'Family member deleted successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get structured family tree data (Nodes & Edges for ReactFlow / @xyflow/react)
// @route   GET /api/family-tree
// @access  Private
const getFamilyTreeData = async (req, res) => {
  try {
    const patientId = await getPatientIdFromReq(req);
    if (!patientId) {
      return res.status(400).json({ success: false, message: 'Patient profile required' });
    }

    const patient = await Patient.findById(patientId).populate('user', 'name');
    const members = await FamilyMember.find({ patient: patientId });

    // Build node hierarchy
    const nodes = [];
    const edges = [];

    // Root Patient Node
    const patientNodeId = `patient-${patient._id}`;
    nodes.push({
      id: patientNodeId,
      type: 'default',
      data: {
        label: `${patient.user.name} (Patient)`,
        relationship: 'Self / Proband',
        gender: patient.gender,
        healthConditions: [],
        livingStatus: 'Living',
        isPatient: true,
      },
      position: { x: 300, y: 300 },
      style: {
        background: '#0284c7',
        color: '#ffffff',
        border: '2px solid #0369a1',
        borderRadius: '12px',
        padding: '12px',
        fontWeight: 'bold',
        minWidth: '180px',
      }
    });

    // Grouping by generation level for auto placement
    const genOffsets = {
      'Grandfather': { xOffset: -200, y: 50 },
      'Grandmother': { xOffset: -50, y: 50 },
      'Father': { xOffset: -150, y: 180 },
      'Mother': { xOffset: 50, y: 180 },
      'Uncle': { xOffset: 250, y: 180 },
      'Aunt': { xOffset: 450, y: 180 },
      'Brother': { xOffset: 100, y: 300 },
      'Sister': { xOffset: 500, y: 300 },
      'Cousin': { xOffset: 350, y: 300 },
      'Child': { xOffset: 300, y: 450 },
      'Other': { xOffset: 600, y: 450 },
    };

    let idx = 0;
    members.forEach((m) => {
      const memberNodeId = `member-${m._id}`;
      const preset = genOffsets[m.relationship] || { xOffset: (idx % 4) * 200, y: 200 };
      const hasCondition = m.geneticConditions.length > 0 || m.healthConditions.length > 0;

      nodes.push({
        id: memberNodeId,
        type: 'default',
        data: {
          label: `${m.name} (${m.relationship})`,
          relationship: m.relationship,
          gender: m.gender,
          livingStatus: m.livingStatus,
          healthConditions: m.healthConditions,
          geneticConditions: m.geneticConditions,
          isPatient: false,
        },
        position: { x: 300 + preset.xOffset, y: preset.y },
        style: {
          background: hasCondition ? '#fff1f2' : '#f0f9ff',
          color: '#1e293b',
          border: hasCondition ? '2px solid #f43f5e' : '1.5px solid #0ea5e9',
          borderRadius: '10px',
          padding: '10px',
          minWidth: '160px',
        }
      });

      // Connect edges based on relationship
      let sourceId = memberNodeId;
      let targetId = patientNodeId;

      if (['Father', 'Mother', 'Brother', 'Sister'].includes(m.relationship)) {
        edges.push({
          id: `e-${memberNodeId}-${patientNodeId}`,
          source: sourceId,
          target: targetId,
          animated: true,
          style: { stroke: '#0284c7', strokeWidth: 2 },
          label: m.relationship,
        });
      } else if (['Grandfather', 'Grandmother'].includes(m.relationship)) {
        // connect to father/mother if exist, else patient
        edges.push({
          id: `e-${memberNodeId}-${patientNodeId}`,
          source: sourceId,
          target: targetId,
          style: { stroke: '#94a3b8', strokeDasharray: '5,5' },
          label: m.relationship,
        });
      } else if (m.relationship === 'Child') {
        edges.push({
          id: `e-${patientNodeId}-${memberNodeId}`,
          source: patientNodeId,
          target: memberNodeId,
          animated: true,
          style: { stroke: '#10b981', strokeWidth: 2 },
          label: 'Child',
        });
      } else {
        edges.push({
          id: `e-${memberNodeId}-${patientNodeId}`,
          source: sourceId,
          target: targetId,
          style: { stroke: '#cbd5e1' },
          label: m.relationship,
        });
      }
      idx++;
    });

    return res.json({ success: true, nodes, edges, rawMembersCount: members.length });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getFamilyMembers,
  addFamilyMember,
  updateFamilyMember,
  deleteFamilyMember,
  getFamilyTreeData,
};
