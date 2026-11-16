import React, { useState, useEffect } from 'react';
import api from '../services/api';
import FamilyTree from '../components/FamilyTree';
import { Network, Info, PlusCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

const FamilyTreePage = () => {
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [selectedNode, setSelectedNode] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTreeData = async () => {
      try {
        const res = await api.get('/family-members/tree');
        if (res.data.success) {
          setNodes(res.data.nodes);
          setEdges(res.data.edges);
        }
      } catch (err) {
        console.error('Failed to load family tree data', err);
      } finally {
        setLoading(false);
      }
    };

    fetchTreeData();
  }, []);

  const handleNodeClick = (node) => {
    setSelectedNode(node);
  };

  if (loading) {
    return (
      <div className="page-wrapper" style={{ textAlign: 'center', padding: '4rem' }}>
        <p>Generating interactive family tree visualization...</p>
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title">Interactive Family Pedigree Tree</h1>
          <p className="page-subtitle">Visual representation of inherited family medical conditions</p>
        </div>
        <Link to="/patient/family-history" className="btn btn-primary">
          <PlusCircle size={18} /> Manage Relatives List
        </Link>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: selectedNode ? '1fr 300px' : '1fr', gap: '1.5rem' }}>
        <div>
          <FamilyTree initialNodes={nodes} initialEdges={edges} onNodeClick={handleNodeClick} />
          <div style={{ marginTop: '0.75rem', fontSize: '0.8rem', color: 'var(--gray-500)', display: 'flex', gap: '1.5rem' }}>
            <span>&bull; Blue Cards = Patient</span>
            <span>&bull; Teal Cards = Living Relatives</span>
            <span>&bull; Red outline/text = Reported Health/Genetic Conditions</span>
          </div>
        </div>

        {selectedNode && (
          <div className="card" style={{ height: 'fit-content' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '0.75rem', color: 'var(--gray-900)' }}>
              Node Details
            </h3>
            <div style={{ fontSize: '0.9rem', color: 'var(--gray-700)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <div><strong>Name:</strong> {selectedNode.data.label?.split('\n')[0]}</div>
              <div><strong>Relationship:</strong> {selectedNode.data.relationship || 'Self (Patient)'}</div>
              <div><strong>Status:</strong> {selectedNode.data.livingStatus || 'Living'}</div>
              {selectedNode.data.healthConditions?.length > 0 && (
                <div style={{ color: '#b91c1c' }}>
                  <strong>Health Conditions:</strong> {selectedNode.data.healthConditions.join(', ')}
                </div>
              )}
              {selectedNode.data.geneticConditions?.length > 0 && (
                <div style={{ color: 'var(--primary)', fontWeight: '600' }}>
                  <strong>Genetic Conditions:</strong> {selectedNode.data.geneticConditions.join(', ')}
                </div>
              )}
            </div>
            <button
              onClick={() => setSelectedNode(null)}
              className="btn btn-outline btn-sm"
              style={{ width: '100%', marginTop: '1rem' }}
            >
              Close Details
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default FamilyTreePage;
