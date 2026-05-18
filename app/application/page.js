'use client';

import { Suspense, useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { submitApplication } from '@/lib/api';
import styles from './application.module.css';

const fallbackFields = [
  { id: 'location', label: 'Location/Area', type: 'text', required: true },
  { id: 'description', label: 'Description of Request', type: 'textarea', required: false },
  { id: 'nic-copy', label: 'Upload NIC Copy', type: 'file', required: false },
  { id: 'supporting-evidence', label: 'Supporting Evidence', type: 'file', required: false },
];

const normalizeFields = (fields) => {
  if (!Array.isArray(fields) || fields.length === 0) return fallbackFields;

  return fields.map((field, index) => ({
    id: field.id || `${field.label || 'field'}-${index}`,
    label: field.label || `Field ${index + 1}`,
    type: field.type || 'text',
    required: field.required !== false,
  }));
};

const getFieldKey = (field) => String(field.id || field.label);

function ApplicationContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const permitId = searchParams.get('permitId');
  const [user, setUser] = useState(null);
  const [selectedPermit, setSelectedPermit] = useState(null);
  const [applicationFields, setApplicationFields] = useState(fallbackFields);
  const [formValues, setFormValues] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (!userData) {
      router.push('/login');
      return;
    }

    setUser(JSON.parse(userData));
  }, [router]);

  useEffect(() => {
    const loadSelectedPermit = async () => {
      let permit = null;

      try {
        const storedPermit = localStorage.getItem('selected_permit');
        if (storedPermit) {
          const parsed = JSON.parse(storedPermit);
          if (!permitId || String(parsed.id) === String(permitId)) {
            permit = parsed;
          }
        }
      } catch (err) {
        console.warn('Failed to read selected permit', err);
      }

      try {
        const response = await fetch('/api/permits');
        const data = await response.json();
        const permits = Array.isArray(data.permits) ? data.permits : [];
        const found = permits.find((item) => String(item.id) === String(permitId));

        if (found) {
          permit = {
            id: found.id,
            title: found.name || found.title,
            description: found.description,
            category: found.category,
            fields: normalizeFields(found.required_documents),
          };
        }
      } catch (err) {
        console.warn('Failed to load permits', err);
      }

      if (permit) {
        const fields = normalizeFields(permit.fields || permit.required_documents);
        setSelectedPermit({ ...permit, fields });
        setApplicationFields(fields);
      } else {
        setSelectedPermit(null);
        setApplicationFields(fallbackFields);
      }
    };

    loadSelectedPermit();
  }, [permitId]);

  const handleChange = (field, value) => {
    setFormValues((prev) => ({ ...prev, [getFieldKey(field)]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (!user) {
        setError('User not authenticated');
        return;
      }

      const responses = applicationFields.map((field) => {
        const value = formValues[getFieldKey(field)] || '';
        if (field.type === 'file' && value && typeof value === 'object') {
          return {
            label: field.label,
            type: field.type,
            value: value.name || '',
            fileName: value.name || '',
            fileType: value.type || '',
            size: value.size || '',
            uploadedDate: value.uploadedDate || '',
            dataUrl: value.dataUrl || '',
          };
        }

        return {
          label: field.label,
          type: field.type,
          value,
        };
      });

      const locationField = responses.find((field) =>
        /location|address|property|area/i.test(field.label)
      );

      const result = await submitApplication({
        userId: user.id,
        permitId: selectedPermit?.id || permitId || null,
        permitType: selectedPermit?.title || selectedPermit?.category || 'General Permit',
        location: locationField?.value || 'Not specified',
        description: JSON.stringify(responses),
        documents: responses.filter((field) => field.type === 'file' && field.value),
      });

      if (result.error) {
        setError(result.error);
      } else {
        router.push('/User/my-applications');
      }
    } catch (err) {
      console.error('submitApplication error', err);
      setError('Failed to submit application. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const clearForm = () => {
    setFormValues({});
  };

  const renderField = (field) => {
    const key = getFieldKey(field);
    const placeholder = `Enter ${field.label.toLowerCase()}`;
    const commonProps = {
      id: key,
      name: key,
      required: field.required,
    };

    if (field.type === 'textarea') {
      return (
        <textarea
          {...commonProps}
          rows="5"
          placeholder={placeholder}
          value={formValues[key] || ''}
          onChange={(event) => handleChange(field, event.target.value)}
        />
      );
    }

    if (field.type === 'select') {
      return (
        <select
          {...commonProps}
          value={formValues[key] || ''}
          onChange={(event) => handleChange(field, event.target.value)}
        >
          <option value="">Select {field.label.toLowerCase()}</option>
          <option value="Option 1">Option 1</option>
          <option value="Option 2">Option 2</option>
          <option value="Option 3">Option 3</option>
        </select>
      );
    }

    if (field.type === 'checkbox') {
      return (
        <label className={styles.choiceField}>
          <input
            {...commonProps}
            type="checkbox"
            checked={Boolean(formValues[key])}
            onChange={(event) => handleChange(field, event.target.checked ? 'Yes' : '')}
          />
          {field.label}
        </label>
      );
    }

    if (field.type === 'radio') {
      return (
        <label className={styles.choiceField}>
          <input
            {...commonProps}
            type="radio"
            value="Selected"
            checked={formValues[key] === 'Selected'}
            onChange={(event) => handleChange(field, event.target.value)}
          />
          {field.label}
        </label>
      );
    }

    if (field.type === 'file') {
      return (
        <input
          {...commonProps}
          type="file"
          accept=".pdf,image/*"
          onChange={(event) => {
            const file = event.target.files && event.target.files[0];
            if (!file) {
              handleChange(field, '');
              return;
            }

            const reader = new FileReader();
            reader.onload = () => {
              handleChange(field, {
                name: file.name,
                type: file.type,
                size: `${Math.ceil(file.size / 1024)} KB`,
                uploadedDate: new Date().toLocaleDateString(),
                dataUrl: String(reader.result || ''),
              });
            };
            reader.readAsDataURL(file);
          }}
        />
      );
    }

    return (
      <input
        {...commonProps}
        type={field.type === 'number' ? 'number' : field.type}
        placeholder={placeholder}
        value={formValues[key] || ''}
        onChange={(event) => handleChange(field, event.target.value)}
      />
    );
  };

  if (!user) return null;

  return (
    <div>
      <Navbar hideMainLinks />

      <div className={styles.container}>
        <div className={styles.formHeader}>
          <h1>{selectedPermit?.title || 'General Permit Application Form'}</h1>
          <p>{selectedPermit?.description || 'Please ensure all details are accurate before submission.'}</p>
        </div>

        {error && <div className={styles.errorMessage}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className={styles.formSection}>
            <h3>1. Applicant Information</h3>
            <div className={styles.gridRow}>
              <div className={styles.formGroup}>
                <label>Full Name</label>
                <input type="text" value={user.fullName ?? ''} disabled />
              </div>
              <div className={styles.formGroup}>
                <label>NIC Number</label>
                <input type="text" value={user.nic ?? ''} disabled />
              </div>
            </div>
            <div className={styles.gridRow}>
              <div className={styles.formGroup}>
                <label>Email Address</label>
                <input type="email" value={user.email ?? ''} disabled />
              </div>
            </div>
          </div>

          <div className={styles.formSection}>
            <h3>2. Application Details</h3>
            <div className={styles.dynamicGrid}>
              {applicationFields.map((field) => (
                <div
                  className={`${styles.formGroup} ${field.type === 'textarea' || field.type === 'file' ? styles.fullWidth : ''}`}
                  key={getFieldKey(field)}
                >
                  {field.type !== 'checkbox' && field.type !== 'radio' && (
                    <label htmlFor={getFieldKey(field)}>
                      {field.label}{field.required && <span className={styles.required}> *</span>}
                    </label>
                  )}
                  {renderField(field)}
                </div>
              ))}
            </div>
          </div>

          <div className={styles.buttonGroup}>
            <button
              type="submit"
              className={styles.btnSubmit}
              disabled={loading}
            >
              {loading ? 'Submitting...' : 'Submit Application'}
            </button>
            <button
              type="reset"
              className={styles.btnCancel}
              onClick={clearForm}
            >
              Clear Form
            </button>
          </div>
        </form>
      </div>

      <Footer />
    </div>
  );
}

export default function Application() {
  return (
    <Suspense fallback={null}>
      <ApplicationContent />
    </Suspense>
  );
}
