import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Settings, Plus, Play, Pause, Trash2 } from 'lucide-react';

const AutomationWorkflows = () => {
  const [workflows, setWorkflows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [newWorkflow, setNewWorkflow] = useState({ name: '', trigger: 'LOW_STOCK', action: 'AUTO_REORDER' });

  useEffect(() => {
    fetchWorkflows();
  }, []);

  const fetchWorkflows = async () => {
    try {
      const res = await axios.get('/api/automation/workflows', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setWorkflows(res.data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/automation/workflows', newWorkflow, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setShowModal(false);
      fetchWorkflows();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-purple-100 rounded-lg text-purple-600">
            <Settings size={28} />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Automation Workflows</h1>
            <p className="text-gray-500">Put your shop on autopilot with smart rules</p>
          </div>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors font-semibold"
        >
          <Plus size={20} /> New Workflow
        </button>
      </div>

      {loading ? (
        <div className="text-center py-10">Loading Workflows...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {workflows.map(wf => (
            <div key={wf._id} className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
              <div className="flex justify-between items-start mb-4">
                <h3 className="font-bold text-lg text-gray-900">{wf.name}</h3>
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${wf.status === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                  {wf.status}
                </span>
              </div>
              
              <div className="space-y-3 mb-6">
                <div className="flex items-center gap-3">
                  <span className="w-16 text-xs font-bold text-gray-400 uppercase">When</span>
                  <div className="px-3 py-1 bg-gray-50 border border-gray-200 rounded text-sm font-medium text-gray-700">
                    {wf.trigger.replace(/_/g, ' ')}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="w-16 text-xs font-bold text-indigo-400 uppercase">Then</span>
                  <div className="px-3 py-1 bg-indigo-50 border border-indigo-200 rounded text-sm font-medium text-indigo-700">
                    {wf.action.replace(/_/g, ' ')}
                  </div>
                </div>
              </div>

              <div className="flex gap-2 border-t pt-4">
                <button className="flex-1 flex justify-center items-center gap-2 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-50 rounded-lg transition-colors">
                  {wf.status === 'ACTIVE' ? <><Pause size={16}/> Pause</> : <><Play size={16}/> Activate</>}
                </button>
                <button className="flex-1 flex justify-center items-center gap-2 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                  <Trash2 size={16}/> Delete
                </button>
              </div>
            </div>
          ))}

          {workflows.length === 0 && (
            <div className="col-span-2 text-center py-16 bg-white rounded-2xl border border-gray-200 border-dashed">
              <h3 className="text-xl font-bold text-gray-900 mb-2">No workflows yet</h3>
              <p className="text-gray-500 mb-6">Create your first automated rule to save time.</p>
              <button 
                onClick={() => setShowModal(true)}
                className="px-6 py-2 bg-indigo-50 text-indigo-600 rounded-xl font-semibold hover:bg-indigo-100"
              >
                Create Workflow
              </button>
            </div>
          )}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md">
            <h2 className="text-2xl font-bold mb-6">Create Workflow</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Workflow Name</label>
                <input 
                  type="text" required
                  className="w-full px-4 py-2 border rounded-xl"
                  value={newWorkflow.name}
                  onChange={(e) => setNewWorkflow({...newWorkflow, name: e.target.value})}
                  placeholder="e.g., Auto reorder rice"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Trigger (When)</label>
                <select 
                  className="w-full px-4 py-2 border rounded-xl"
                  value={newWorkflow.trigger}
                  onChange={(e) => setNewWorkflow({...newWorkflow, trigger: e.target.value})}
                >
                  <option value="LOW_STOCK">Stock falls below minimum</option>
                  <option value="NEW_ORDER">New order received</option>
                  <option value="HIGH_DEMAND_PREDICTION">High demand predicted</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Action (Then)</label>
                <select 
                  className="w-full px-4 py-2 border rounded-xl"
                  value={newWorkflow.action}
                  onChange={(e) => setNewWorkflow({...newWorkflow, action: e.target.value})}
                >
                  <option value="AUTO_REORDER">Automatically place reorder</option>
                  <option value="NOTIFY_VENDOR">Send SMS/Email Alert</option>
                  <option value="ADJUST_PRICE">Increase price by 5%</option>
                </select>
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-2 bg-gray-100 text-gray-700 rounded-xl font-semibold">Cancel</button>
                <button type="submit" className="flex-1 py-2 bg-indigo-600 text-white rounded-xl font-semibold">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AutomationWorkflows;
