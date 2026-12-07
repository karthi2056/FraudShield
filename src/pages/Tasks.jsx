
import { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
    getTasks,
    addTask,
    updateTask,
    deleteTask,
    summarizeTask
} from '../services/TaskApi';
import { uploadTaskAttachment } from '../services/TaskApi';

function Tasks() {
    const { user } = useOutletContext();
    const [tasks, setTasks] = useState([]);
    const [summaries, setSummaries] = useState({});
    const [summarizingId, setSummarizingId] = useState(null);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [priority, setPriority] = useState('Medium');
    const [editingId, setEditingId] = useState(null);
    const [error, setError] = useState('');
    const [uploadMessage, setUploadMessage] = useState('');
    const [uploadingId, setUploadingId] = useState(null);

    const loadTasks = async () => {
        try {
            const response = await getTasks();
            setTasks(response.data);
            setError('');
        } catch (err) {
            setError(err.response?.data?.message || 'Unable to load tasks');
        }
    };

    useEffect(() => {
        let ignore = false;

        getTasks()
            .then((response) => {
                if (!ignore) {
                    setTasks(response.data);
                    setError('');
                }
            })
            .catch((err) => {
                if (!ignore) {
                    setError(err.response?.data?.message || 'Unable to load tasks');
                }
            });

        return () => {
            ignore = true;
        };
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();

        const data = {
            title: title.trim(),
            description: description.trim(),
            priority,
            status: 'Pending'
        };

        try {
            if (editingId) {
                await updateTask(editingId, data);
            } else {
                await addTask(data);
            }

            setTitle('');
            setDescription('');
            setPriority('Medium');
            setEditingId(null);

            await loadTasks();
        } catch (err) {
            setError(err.response?.data?.message || 'Unable to save task');
        }
    };

    const handleEdit = (task) => {
        setEditingId(task._id);
        setTitle(task.title);
        setDescription(task.description || '');
        setPriority(task.priority);
    };

    const handleDelete = async (id) => {
        try {
            await deleteTask(id);
            await loadTasks();
        } catch (err) {
            setError(err.response?.data?.message || 'Unable to delete task');
        }
    };

    const handleSummarize = async (taskId) => {
        setError('');
        setSummarizingId(taskId);

        try {
            const response = await summarizeTask(taskId);
            setSummaries((current) => ({
                ...current,
                [taskId]: response.data.summary
            }));
        } catch (err) {
            setError(err.response?.data?.message || 'Unable to summarize task');
        } finally {
            setSummarizingId(null);
        }
    };

    const handleAttachmentUpload = async (taskId, file) => {
        if (!file) return;

        setUploadMessage('');

        const allowedTypes = [
            'image/jpeg',
            'image/png',
            'image/webp',
            'image/gif'
        ];

        if (!allowedTypes.includes(file.type)) {
            setUploadMessage('Only JPG, PNG, WEBP and GIF images are allowed');
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setUploadMessage('Image size must not exceed 5 MB');
            return;
        }

        try {
            setUploadingId(taskId);

            const response = await uploadTaskAttachment(taskId, file);

            setUploadMessage(response.data.message);

            await loadTasks();
        } catch (err) {
            setUploadMessage(
                err.response?.data?.message || 'Image upload failed'
            );
        } finally {
            setUploadingId(null);
        }
    };

    return (
        <div className="p-6 text-white">
            <h1 className="text-2xl font-semibold mb-5">
                FraudShield Tasks <span className="text-sm text-slate-400">({user?.role || 'member'})</span>
            </h1>

            {error && (
                <p className="text-red-400 mb-3">{error}</p>
            )}

            {uploadMessage && (
                <p className="mb-3 text-green-400">{uploadMessage}</p>
            )}

            <form onSubmit={handleSubmit} className="flex flex-wrap gap-3 mb-6">
                <input
                    className="border border-slate-600 bg-slate-800 rounded p-2"
                    placeholder="Task title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                />

                <input
                    className="border border-slate-600 bg-slate-800 rounded p-2"
                    placeholder="Description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                />

                <select
                    className="border border-slate-600 bg-slate-800 rounded p-2"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                >
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                </select>

                <button
                    className="border rounded px-4 py-2"
                    type="submit"
                >
                    {editingId ? 'Update Task' : 'Add Task'}
                </button>
            </form>

            <div className="overflow-x-auto">
                <table className="w-full border border-slate-700">
                    <thead>
                        <tr>
                            <th className="border border-slate-700 p-2">Title</th>
                            <th className="border border-slate-700 p-2">Description</th>
                            <th className="border border-slate-700 p-2">Priority</th>
                            <th className="border border-slate-700 p-2">AI Summary</th>
                            <th className="border border-slate-700 p-2">Attachment</th>
                            <th className="border border-slate-700 p-2">Actions</th>
                        </tr>
                    </thead>

                    <tbody>
                        {tasks.map((task) => (
                            <tr key={task._id}>
                                <td className="border border-slate-700 p-2">
                                    {task.title}
                                </td>

                                <td className="border border-slate-700 p-2">
                                    {task.description}
                                </td>

                                <td className="border border-slate-700 p-2">
                                    {task.priority}
                                </td>

                                <td className="border border-slate-700 p-2">
                                    <button
                                        className="border rounded px-2"
                                        disabled={summarizingId === task._id}
                                        onClick={() => handleSummarize(task._id)}
                                    >
                                        {summarizingId === task._id ? 'Summarizing...' : 'Summarize'}
                                    </button>
                                    {summaries[task._id] && (
                                        <p className="mt-2 text-sm text-slate-300">
                                            {summaries[task._id]}
                                        </p>
                                    )}
                                </td>

                                <td className="border border-slate-700 p-2">
                                    <input
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp,image/gif"
                                        disabled={uploadingId === task._id}
                                        onChange={(e) => {
                                            const file = e.target.files[0];
                                            handleAttachmentUpload(task._id, file);
                                            e.target.value = '';
                                        }}
                                    />

                                    {uploadingId === task._id && (
                                        <p>Uploading...</p>
                                    )}

                                    {task.attachmentUrl && (
                                        <a
                                            href={task.attachmentUrl}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="text-blue-400 block mt-2"
                                        >
                                            View Image
                                        </a>
                                    )}
                                </td>

                                <td className="border border-slate-700 p-2">
                                    <button
                                        className="border rounded px-2 mr-2"
                                        onClick={() => handleEdit(task)}
                                    >
                                        Edit
                                    </button>

                                    <button
                                        className="border rounded px-2"
                                        onClick={() => handleDelete(task._id)}
                                    >
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default Tasks;
