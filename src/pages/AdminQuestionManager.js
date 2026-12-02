import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { questionAPI } from '../services/api';
import './AdminPage.css';

const keys = ['A', 'B', 'C', 'D'];
const emptyQuestion = (kind) => ({ type: 'text', name: '', durationSeconds: 300, imageUrl: '', options: keys.map((key) => ({ key, text: '', imageUrl: '' })), answer: 'A', completed: true, kind });

const AdminQuestionManager = ({ kind }) => {
  const isQuiz = kind === 'quiz';
  const label = isQuiz ? 'Quiz' : 'Assignment';
  const [questions, setQuestions] = useState([]);
  const [form, setForm] = useState(emptyQuestion(kind));
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [imagePreview, setImagePreview] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const response = isQuiz ? await questionAPI.getAdminQuiz() : await questionAPI.getAdminAssignment();
      setQuestions(response.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || `Could not load ${label.toLowerCase()} questions`);
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [kind]); // eslint-disable-line react-hooks/exhaustive-deps

  const change = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }));
  };

  const changeOption = (key, text) => setForm((current) => ({
    ...current,
    options: current.options.map((option) => option.key === key ? { ...option, text } : option),
  }));

  const reset = () => { setEditingId(null); setForm(emptyQuestion(kind)); setImagePreview(''); };

  const edit = (question) => {
    setEditingId(question.id);
    setForm({
      id: question.id,
      type: question.type || 'text',
      name: question.name || '',
      imageUrl: question.imageUrl || '',
      imageData: question.imageData || '',
      imageContentType: question.imageContentType || '',
      imageName: question.imageName || '',
      options: question.options?.length === 4
        ? question.options.map((option) => ({ key: option.key, text: option.text || '', imageUrl: option.imageUrl || '' }))
        : keys.map((key) => ({ key, text: '', imageUrl: '' })),
      answer: question.answer || 'A',
      completed: question.completed !== false,
      durationSeconds: question.durationSeconds || 300,
    });
    setImagePreview(question.imageData || (question.imageUrl ? question.imageUrl : ''));
  };

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    try {
      if (form.type === 'text' && !form.name.trim()) {
        setError('Text questions require a question prompt');
        return;
      }

      if (form.type === 'image' && !form.imageData && !form.imageUrl) {
        setError('Image questions require an uploaded image');
        return;
      }

      if (form.type === 'text' && form.options.some((option) => !option.text.trim())) {
        setError('Text questions require text for every option');
        return;
      }

      const payload = { ...form };
      if (editingId) {
        if (isQuiz) await questionAPI.updateQuiz(editingId, payload); else await questionAPI.updateAssignment(editingId, payload);
      } else {
        if (isQuiz) await questionAPI.createQuiz(payload); else await questionAPI.createAssignment(payload);
      }
      reset(); await load();
    } catch (err) { setError(err.response?.data?.message || `Could not save ${label.toLowerCase()} question`); }
  };

  const remove = async (id) => {
    if (!window.confirm(`Delete ${label.toLowerCase()} question ${id}?`)) return;
    try {
      if (isQuiz) await questionAPI.deleteQuiz(id); else await questionAPI.deleteAssignment(id);
      if (editingId === id) reset(); await load();
    } catch (err) { setError(err.response?.data?.message || `Could not delete ${label.toLowerCase()} question`); }
  };

  const handleImageFile = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError('Image must be smaller than 2 MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result;
      setImagePreview(dataUrl);
      setForm((current) => ({
        ...current,
        imageUrl: '',
        imageData: dataUrl,
        imageContentType: file.type,
        imageName: file.name,
      }));
    };
    reader.readAsDataURL(file);
  };

  return (
    <main className="admin-page">
      <header className="admin-header"><h1>{label} Questions</h1><Link className="admin-button secondary" to="/admin">Back to admin</Link></header>
      <div className="admin-layout">
        <section className="admin-panel">
          <h2>Question list</h2>{error && <p className="admin-error">{error}</p>}
          {loading ? <p className="admin-empty">Loading questions...</p> : questions.length === 0 ? <p className="admin-empty">No {label.toLowerCase()} questions.</p> : (
            <table className="question-table"><thead><tr><th>ID</th><th>Type</th><th>Question</th><th>Answer</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>{[...questions].sort((a,b) => a.id-b.id).map((question) => (
                <tr key={question.id || question._id}><td>{question.id}</td><td>{question.type}</td><td>{question.name || 'Untitled image question'}</td><td>{question.answer}</td><td>{question.completed ? 'Active' : 'Draft'}</td><td><button className="admin-button secondary" type="button" onClick={() => edit(question)}>Edit</button>{' '}<button className="admin-button danger" type="button" onClick={() => remove(question.id)}>Delete</button></td></tr>
              ))}</tbody></table>
          )}
        </section>
        <aside className="admin-panel"><h2>{editingId ? `Edit ${label.toLowerCase()} question ${editingId}` : `Add ${label.toLowerCase()} question`}</h2>
          <form className="question-form" onSubmit={submit}>
            <div className="question-type-toggle">
              <button type="button" className={form.type === 'text' ? 'admin-button' : 'admin-button secondary'} onClick={() => { setForm((c) => ({...c,type:'text',imageUrl:'',imageData:'',imageContentType:'',imageName:''})); setImagePreview(''); }}>Text question</button>
              <button type="button" className={form.type === 'image' ? 'admin-button' : 'admin-button secondary'} onClick={() => setForm((c) => ({...c,type:'image'}))}>Image question</button>
            </div>
            <label>Question prompt<textarea name="name" value={form.name} onChange={change} required={form.type === 'text'} rows="3" /></label>
            {form.type === 'image' && (
              <>
                <label>Question image<input type="file" accept="image/*" onChange={handleImageFile} required={!editingId && !form.imageData} /></label>
                {imagePreview && <div className="question-image-preview"><img src={imagePreview} alt="Question preview" /></div>}
              </>
            )}
            <div className="option-editor"><span className="option-editor-title">Options</span>{form.options.map((option) => <label key={option.key}>Option {option.key}<input value={option.text} onChange={(event) => changeOption(option.key,event.target.value)} required /></label>)}</div>
            <label>Correct answer<select name="answer" value={form.answer} onChange={change}>{keys.map((key) => <option key={key} value={key}>{key}</option>)}</select></label>
            <label><input name="completed" type="checkbox" checked={form.completed} onChange={change} /> Active for {label.toLowerCase()}</label>
            {!isQuiz && <label>Time for this question (minutes)<input name="durationSeconds" type="number" min="1" max="1440" value={Math.ceil(form.durationSeconds / 60)} onChange={(event) => setForm((current) => ({ ...current, durationSeconds: Number(event.target.value) * 60 }))} required /></label>}
            <button className="admin-button" type="submit">{editingId ? 'Save changes' : 'Add question'}</button>{editingId && <button className="admin-button secondary" type="button" onClick={reset}>Cancel</button>}
          </form>
        </aside>
      </div>
    </main>
  );
};

export default AdminQuestionManager;
