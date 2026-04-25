'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import styles from './addapplication.module.css';

export default function AddApplication() {
  const router = useRouter();
  const [category, setCategory] = useState('Tree Felling');
  const [formTitle, setFormTitle] = useState('Permit Application Form');
  const [fields, setFields] = useState([
    { id: 1, label: 'Owner Name', type: 'text', required: true },
    { id: 2, label: 'Contact Number', type: 'tel', required: true },
    { id: 3, label: 'Property Address', type: 'text', required: true },
  ]);
  const [nextId, setNextId] = useState(4);
  const [savedForms, setSavedForms] = useState([
    { id: 1, title: 'Tree Felling Permit', category: 'Tree Felling', fields: 5, createdDate: 'Apr 10, 2026' },
    { id: 2, title: 'Land Development', category: 'Land Development', fields: 8, createdDate: 'Apr 8, 2026' },
    { id: 3, title: 'Water Usage Permit', category: 'Water Usage', fields: 6, createdDate: 'Apr 5, 2026' },
  ]);

  const categories = [
    'Tree Felling',
    'Land Development',
    'Water Usage',
    'Mining',
    'Industrial',
    'Environmental',
    'Construction',
    'Other'
  ];

  const fieldTypes = [
    { value: 'text', label: 'Text Input' },
    { value: 'email', label: 'Email' },
    { value: 'tel', label: 'Phone Number' },
    { value: 'number', label: 'Number' },
    { value: 'date', label: 'Date' },
    { value: 'file', label: 'File Upload' },
    { value: 'textarea', label: 'Long Text' },
    { value: 'select', label: 'Dropdown' },
    { value: 'checkbox', label: 'Checkbox' },
  ];

  const addField = () => {
    setFields([...fields, { id: nextId, label: 'New Field', type: 'text', required: false }]);
    setNextId(nextId + 1);
  };

  const updateField = (id, key, value) => {
    setFields(fields.map(f => f.id === id ? { ...f, [key]: value } : f));
  };

  const removeField = (id) => {
    if (fields.length > 1) {
      setFields(fields.filter(f => f.id !== id));
    }
  };

  const saveForm = () => {
    const newForm = {
      id: savedForms.length + 1,
      title: formTitle,
      category: category,
      fields: fields.length,
      createdDate: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
    };
    setSavedForms([newForm, ...savedForms]);
    alert('Form saved successfully!');
  };

  const deleteForm = (id) => {
    setSavedForms(savedForms.filter(f => f.id !== id));
  };

  return (
    <main className={styles.mainContent}>
      <div className={styles.pageHeader}>
        <div>
          <h1>Application Form Builder</h1>
          <p>Create and manage permit application forms</p>
        </div>
        <button className={styles.backBtn} onClick={() => router.back()}>← Back</button>
      </div>

      <div className={styles.layout}>
        {/* Form Builder */}
        <div className={styles.builderSection}>
          <div className={styles.card}>
            <h3>📋 Form Configuration</h3>
            <div className={styles.formGrid}>
              <div className={styles.formGroup}>
                <label>Form Title *</label>
                <input 
                  type="text" 
                  placeholder="Enter form title"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className={styles.input}
                />
              </div>
              <div className={styles.formGroup}>
                <label>Permit Category *</label>
                <select 
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className={styles.select}
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className={styles.card}>
            <div className={styles.cardHeader}>
              <h3>📝 Form Fields ({fields.length})</h3>
              <button className={styles.addFieldBtn} onClick={addField}>+ Add Field</button>
            </div>

            <div className={styles.fieldsList}>
              {fields.map((field, idx) => (
                <div key={field.id} className={styles.fieldRow}>
                  <div className={styles.fieldNumber}>{idx + 1}</div>
                  <div className={styles.fieldInputs}>
                    <div className={styles.fieldGroup}>
                      <label>Field Label</label>
                      <input 
                        type="text" 
                        value={field.label}
                        onChange={(e) => updateField(field.id, 'label', e.target.value)}
                        className={styles.fieldInput}
                      />
                    </div>
                    <div className={styles.fieldGroup}>
                      <label>Input Type</label>
                      <select 
                        value={field.type}
                        onChange={(e) => updateField(field.id, 'type', e.target.value)}
                        className={styles.fieldSelect}
                      >
                        {fieldTypes.map(ft => (
                          <option key={ft.value} value={ft.value}>{ft.label}</option>
                        ))}
                      </select>
                    </div>
                    <div className={styles.fieldGroup}>
                      <label>
                        <input 
                          type="checkbox"
                          checked={field.required}
                          onChange={(e) => updateField(field.id, 'required', e.target.checked)}
                        />
                        Required
                      </label>
                    </div>
                  </div>
                  <button 
                    className={styles.deleteBtn}
                    onClick={() => removeField(field.id)}
                    disabled={fields.length === 1}
                    title="Delete field"
                  >
                    🗑️
                  </button>
                </div>
              ))}
            </div>

            <div className={styles.actionButtons}>
              <button className={styles.btnSave} onClick={saveForm}>✓ Save Form</button>
              <button className={styles.btnPreview}>👁 Preview Form</button>
              <button className={styles.btnCancel} onClick={() => router.back()}>Cancel</button>
            </div>
          </div>
        </div>

        {/* Saved Forms Sidebar */}
        <div className={styles.sidebarSection}>
          <div className={styles.card}>
            <h3 className={styles.sidebarTitle}>📁 Saved Forms</h3>
            
            {savedForms.length === 0 ? (
              <p className={styles.emptyState}>No saved forms yet</p>
            ) : (
              <div className={styles.formsList}>
                {savedForms.map(form => (
                  <div key={form.id} className={styles.formCard}>
                    <div className={styles.formInfo}>
                      <h4>{form.title}</h4>
                      <p className={styles.category}>{form.category}</p>
                      <p className={styles.meta}>{form.fields} fields • {form.createdDate}</p>
                    </div>
                    <div className={styles.formActions}>
                      <button className={styles.editBtn} title="Edit form">✎</button>
                      <button className={styles.deleteFormBtn} onClick={() => deleteForm(form.id)} title="Delete form">✕</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className={styles.card}>
            <h3>ℹ️ Help</h3>
            <div className={styles.helpContent}>
              <p><strong>Field Types:</strong></p>
              <ul>
                <li><strong>Text:</strong> Single line text input</li>
                <li><strong>Textarea:</strong> Multi-line text</li>
                <li><strong>Date:</strong> Calendar picker</li>
                <li><strong>File:</strong> Document upload</li>
                <li><strong>Email:</strong> Email validation</li>
                <li><strong>Phone:</strong> Phone number format</li>
              </ul>
              <p style={{marginTop: '15px'}}><strong>Tips:</strong></p>
              <ul>
                <li>Mark important fields as required</li>
                <li>Order fields logically</li>
                <li>Use descriptive labels</li>
                <li>Test with preview before saving</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
