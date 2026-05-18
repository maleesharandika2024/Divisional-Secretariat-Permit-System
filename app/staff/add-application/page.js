'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import styles from './addapplication.module.css';
import {
  FaAlignLeft,
  FaCalendarAlt,
  FaCheckSquare,
  FaChevronDown,
  FaCloudUploadAlt,
  FaCopy,
  FaEdit,
  FaEnvelope,
  FaFont,
  FaGripVertical,
  FaMobileAlt,
  FaPaperPlane,
  FaPhone,
  FaPlusCircle,
  FaRegCircle,
  FaRegTrashAlt,
  FaTrashAlt,
} from 'react-icons/fa';
import { createPermit, deletePermit, fetchPermits, updatePermit } from '@/lib/api';

const defaultFields = [
  { id: 1, label: 'Owner Name', type: 'text', required: true },
  { id: 2, label: 'Contact Number', type: 'tel', required: true },
  { id: 3, label: 'Property Address', type: 'text', required: true },
  { id: 4, label: 'Tree Species', type: 'select', required: true },
  { id: 5, label: 'Number of Trees', type: 'number', required: true },
  { id: 6, label: 'Reason for Felling', type: 'textarea', required: true },
];

const categories = ['Tree Felling', 'Animal Transport', 'Business Registration', 'Liquor Sales', 'Mining Permit', 'Gun Powder', 'Other'];

const fieldTypes = [
  { value: 'text', label: 'Text Input', helper: 'Single line text', icon: FaFont },
  { value: 'textarea', label: 'Textarea', helper: 'Multi line text', icon: FaAlignLeft },
  { value: 'tel', label: 'Phone Number', helper: 'Enter phone number', icon: FaPhone },
  { value: 'email', label: 'Email', helper: 'Enter email address', icon: FaEnvelope },
  { value: 'select', label: 'Dropdown', helper: 'Select from options', icon: FaChevronDown },
  { value: 'checkbox', label: 'Checkbox', helper: 'Multiple options', icon: FaCheckSquare },
  { value: 'radio', label: 'Radio Button', helper: 'Single option', icon: FaRegCircle },
  { value: 'date', label: 'Date Picker', helper: 'Select date', icon: FaCalendarAlt },
  { value: 'file', label: 'File Upload', helper: 'Upload file', icon: FaCloudUploadAlt },
];

const typeLabels = {
  text: 'Text Input',
  textarea: 'Textarea',
  tel: 'Phone Number',
  email: 'Email',
  select: 'Dropdown',
  checkbox: 'Checkbox',
  radio: 'Radio Button',
  date: 'Date Picker',
  file: 'File Upload',
  number: 'Text Input',
};

export default function AddApplication({ openApplicationOnPreviewSubmit = true }) {
  const router = useRouter();
  const [category, setCategory] = useState('Tree Felling');
  const [formTitle, setFormTitle] = useState('Permit Application Form');
  const [fields, setFields] = useState(defaultFields);
  const [nextId, setNextId] = useState(7);
  const [editingId, setEditingId] = useState(null);
  const [editingTitle, setEditingTitle] = useState(false);
  const [tempTitle, setTempTitle] = useState(formTitle);
  const [dragOver, setDragOver] = useState(false);
  const [permitsList, setPermitsList] = useState([]);
  const [previewMode, setPreviewMode] = useState('desktop');

  const loadPermitsList = () => {
    try {
      fetchPermits()
        .then((data) => {
          const rows = Array.isArray(data.permits) ? data.permits : [];
          setPermitsList(rows.map((permit) => ({
            id: permit.id,
            title: permit.name || permit.title,
            description: permit.description,
            category: permit.category,
            fields: Array.isArray(permit.required_documents) ? permit.required_documents.map((doc, index) => ({
              id: index + 1,
              label: doc.label || doc,
              type: doc.type || 'file',
              required: doc.required !== false,
            })) : [],
          })));
        });
    } catch (error) {
      console.warn('Failed to load permits', error);
      setPermitsList([]);
    }
  };

  useEffect(() => {
    loadPermitsList();
    try {
      const raw = localStorage.getItem('permit_edit');
      if (raw) {
        const permit = JSON.parse(raw);
        setFormTitle(permit.title || 'Permit Application Form');
        setCategory(permit.category || 'Tree Felling');
        setFields(Array.isArray(permit.fields) && permit.fields.length ? permit.fields : defaultFields);
        setEditingId(permit.id || null);
        localStorage.removeItem('permit_edit');
      }
    } catch (error) {
      console.warn('No permit_edit to load', error);
    }
  }, []);

  const addFieldWithType = (type) => {
    const label = typeLabels[type] || 'New Field';
    setFields((current) => [...current, { id: nextId, label, type, required: false }]);
    setNextId((current) => current + 1);
    setDragOver(false);
  };

  const updateField = (id, key, value) => {
    setFields((current) => current.map((field) => field.id === id ? { ...field, [key]: value } : field));
  };

  const removeField = (id) => {
    setFields((current) => current.length > 1 ? current.filter((field) => field.id !== id) : current);
  };

  const resetBuilder = () => {
    setEditingId(null);
    setFormTitle('Permit Application Form');
    setCategory('Tree Felling');
    setFields(defaultFields);
    setNextId(7);
  };

  const saveForm = async ({ showAlert = true } = {}) => {
    const payload = {
      name: formTitle,
      description: `Category: ${category}. Fields: ${fields.length}`,
      category,
      required_documents: fields.map(({ label, type, required }) => ({ label, type, required })),
    };

    try {
      let result;

      try {
        result = editingId
          ? await updatePermit({ id: editingId, ...payload })
          : await createPermit(payload);
      } catch (error) {
        if (!editingId || !String(error.message || '').includes('Permit not found')) {
          throw error;
        }

        setEditingId(null);
        result = await createPermit(payload);
      }

      const permit = result?.permit || result || {};
      const newForm = {
        id: permit.id || editingId || Date.now(),
        title: permit.name || formTitle,
        description: permit.description || payload.description,
        category: permit.category || category,
        fields: fields.map((field) => ({ ...field })),
        createdDate: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }),
      };

      window.dispatchEvent(new Event('permits-updated'));
      loadPermitsList();
      setEditingId(newForm.id);
      if (showAlert) alert('Form saved successfully!');
      return newForm;
    } catch (error) {
      console.error('createPermit error', error);
      alert('An error occurred while saving the form.');
      return null;
    }
  };

  const handlePreviewSubmit = async (event) => {
    event.preventDefault();
    const savedForm = await saveForm({ showAlert: false });
    if (!savedForm) return;

    localStorage.setItem('selected_permit', JSON.stringify(savedForm));
    if (openApplicationOnPreviewSubmit) {
      router.push(`/application?permitId=${encodeURIComponent(savedForm.id)}`);
      return;
    }

    alert('Form saved successfully!');
  };

  const handleEditPermit = (permit) => {
    setEditingId(permit.id);
    setFormTitle(permit.title || 'Permit Application Form');
    setCategory(permit.category || 'Tree Felling');
    setFields(Array.isArray(permit.fields) && permit.fields.length ? permit.fields.map((field) => ({ ...field })) : defaultFields);
    const maxId = (permit.fields || defaultFields).reduce((max, field) => Math.max(max, Number(field.id) || 0), 0);
    setNextId(maxId + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeletePermit = (permitId) => {
    const target = permitsList.find((permit) => permit.id === permitId);
    if (!target) return;

    deletePermit(permitId)
      .then(() => {
        if (editingId === permitId) resetBuilder();
        try {
          const selectedPermit = JSON.parse(localStorage.getItem('selected_permit') || 'null');
          if (String(selectedPermit?.id) === String(permitId)) {
            localStorage.removeItem('selected_permit');
          }
          localStorage.setItem('permits-updated-at', String(Date.now()));
        } catch (error) {
          console.warn('Failed to update local permit cache', error);
        }
        window.dispatchEvent(new Event('permits-updated'));
        loadPermitsList();
      })
      .catch((error) => alert(error.message));
  };

  const renderPreviewControl = (field) => {
    const placeholder = `Enter ${field.label.toLowerCase()}`;
    if (field.type === 'textarea') return <textarea placeholder={placeholder} />;
    if (field.type === 'select') return <select defaultValue=""><option value="">Select {field.label.toLowerCase()}</option><option>Option 1</option><option>Option 2</option></select>;
    if (field.type === 'checkbox') return <label className={styles.previewCheck}><input type="checkbox" /> {field.label}</label>;
    if (field.type === 'radio') return <label className={styles.previewCheck}><input type="radio" name={`preview-${field.id}`} /> {field.label}</label>;
    if (field.type === 'file') return <input type="file" />;
    return <input type={field.type === 'number' ? 'number' : field.type} placeholder={placeholder} />;
  };

  return (
    <main className={styles.mainContent}>
      <div className={styles.layout}>
        <aside className={styles.elementsPanel}>
          <div className={styles.panelHeader}>
            <h2>Form Elements</h2>
            <p>Drag elements to the form</p>
          </div>
          <div className={styles.elementsList}>
            {fieldTypes.map((fieldType) => {
              const Icon = fieldType.icon;
              return (
                <button
                  key={fieldType.value}
                  type="button"
                  draggable
                  className={`${styles.elementItem} ${styles[`type_${fieldType.value}`]}`}
                  onClick={() => addFieldWithType(fieldType.value)}
                  onDragStart={(event) => event.dataTransfer.setData('text/plain', fieldType.value)}
                >
                  <span className={styles.elementIcon}><Icon /></span>
                  <span>
                    <strong>{fieldType.label}</strong>
                    <small>{fieldType.helper}</small>
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        <section className={styles.builderPanel}>
          <div className={styles.builderHeader}>
            <div>
              {!editingTitle ? (
                <h1>{formTitle}<button type="button" onClick={() => { setTempTitle(formTitle); setEditingTitle(true); }}><FaEdit /></button></h1>
              ) : (
                <div className={styles.titleEditRow}>
                  <input value={tempTitle} onChange={(event) => setTempTitle(event.target.value)} />
                  <button type="button" onClick={() => { setFormTitle(tempTitle || 'Permit Application Form'); setEditingTitle(false); }}>Save</button>
                  <button type="button" onClick={() => setEditingTitle(false)}>Cancel</button>
                </div>
              )}
              <label className={styles.categoryRow}>
                Permit Category
                <select value={category} onChange={(event) => setCategory(event.target.value)}>
                  {categories.map((item) => <option key={item}>{item}</option>)}
                </select>
              </label>
            </div>
            <div className={styles.builderActions}>
              <button type="button" title="Duplicate" onClick={saveForm}><FaCopy /></button>
              <button type="button" title="Reset" onClick={resetBuilder}><FaTrashAlt /></button>
            </div>
          </div>

          <div className={styles.fieldList}>
            {fields.map((field, index) => (
              <article className={styles.fieldCard} key={field.id}>
                <FaGripVertical className={styles.dragHandle} />
                <span className={styles.numberBadge}>{index + 1}</span>
                <div className={styles.fieldMain}>
                  <div className={styles.fieldTop}>
                    <input value={field.label} onChange={(event) => updateField(field.id, 'label', event.target.value)} />
                    <span>{typeLabels[field.type] || field.type}</span>
                  </div>
                  <label className={styles.requiredTag}>
                    <input type="checkbox" checked={field.required} onChange={(event) => updateField(field.id, 'required', event.target.checked)} />
                    Required
                  </label>
                </div>
                <div className={styles.fieldActions}>
                  <select value={field.type} onChange={(event) => updateField(field.id, 'type', event.target.value)} aria-label="Field type">
                    {fieldTypes.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
                    <option value="number">Number</option>
                  </select>
                  <button type="button" onClick={() => removeField(field.id)}><FaRegTrashAlt /></button>
                </div>
              </article>
            ))}
          </div>

          <div
            className={`${styles.dropzone} ${dragOver ? styles.dropzoneActive : ''}`}
            onDragOver={(event) => { event.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(event) => {
              event.preventDefault();
              addFieldWithType(event.dataTransfer.getData('text/plain') || 'text');
            }}
          >
            <FaPlusCircle />
            Drag elements here to add to the form
          </div>

        </section>

        <aside className={styles.previewPanel}>
          <div className={styles.panelHeader}>
            <h2>Live Preview</h2>
            <p>See how the form will look</p>
          </div>
          <form className={`${styles.previewCard} ${previewMode === 'mobile' ? styles.mobilePreview : ''}`} onSubmit={handlePreviewSubmit}>
            {fields.map((field) => (
              <div className={styles.previewField} key={field.id}>
                <label>{field.label}{field.required && <span> *</span>}</label>
                {renderPreviewControl(field)}
              </div>
            ))}
            <button type="submit" className={styles.submitPreview}><FaPaperPlane /> Submit Application</button>
          </form>
          <div className={styles.previewToggle}>
            <button type="button" className={previewMode === 'desktop' ? styles.activePreview : ''} onClick={() => setPreviewMode('desktop')}>Desktop</button>
            <button type="button" className={previewMode === 'mobile' ? styles.activePreview : ''} onClick={() => setPreviewMode('mobile')}><FaMobileAlt /> Mobile</button>
          </div>
        </aside>

        <section className={styles.savedPanel}>
          <div className={styles.savedHeader}>
            <div>
              <h2>Application Types</h2>
              <p>Saved application forms appear below.</p>
            </div>
            <button type="button" onClick={saveForm}>Save Form</button>
          </div>
          <div className={styles.savedList}>
            {permitsList.length > 0 ? permitsList.map((permit) => (
              <article key={permit.id} className={styles.savedItem}>
                <div>
                  <strong>{permit.title}</strong>
                  <small>{permit.description}</small>
                </div>
                <div>
                  <button type="button" onClick={() => handleEditPermit(permit)}>Edit</button>
                  <button type="button" onClick={() => handleDeletePermit(permit.id)}>Delete</button>
                </div>
              </article>
            )) : (
              <p className={styles.emptyList}>No application types saved yet.</p>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
