import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { motion, AnimatePresence } from "framer-motion"
import { toast } from "sonner"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Trash2, Edit2, CheckCircle, XCircle, LogOut, Plus } from 'lucide-react'

const Home = () => {
    const navigate = useNavigate();
    const [todos, setTodos] = useState([]);
    const [newTitle, setNewTitle] = useState("");
    const [newDesc, setNewDesc] = useState("");
    const [editingId, setEditingId] = useState(null);
    const [editTitle, setEditTitle] = useState("");
    const [editDesc, setEditDesc] = useState("");
    
    // Filter & Search states
    const [searchQuery, setSearchQuery] = useState("");
    const [filter, setFilter] = useState("all"); // 'all', 'active', 'completed'
    
    // Auth Check
    const token = localStorage.getItem("token");

    async function getdata() {
        if (!token) {
            navigate("/login");
            return;
        }
        try {
            const response = await fetch("http://localhost:3000/todo", {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": token
                }
            });
            const data = await response.json();
            if (response.ok) {
                setTodos(data);
            } else if (response.status === 401 || response.status === 403) {
                handleLogout();
            }
        } catch (err) {
            console.error("Error fetching todos:", err);
        }
    }

    // Run only once on mount (was causing infinite loop!)
    useEffect(() => { 
        if (!token) {
            navigate("/login");
        } else {
            getdata(); 
        }
    }, [navigate, token]);

    async function createTodo(e) {
        e.preventDefault();
        if (!newTitle.trim() || !newDesc.trim()) return;
        
        try {
            const response = await fetch("http://localhost:3000/todo", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": token
                },
                body: JSON.stringify({ title: newTitle, description: newDesc })
            });
            const data = await response.json();
            if (response.ok) {
                setTodos([...todos, data]);
                setNewTitle("");
                setNewDesc("");
                toast.success("Task created!");
            } else {
                toast.error("Failed to create task");
            }
        } catch (err) {
            console.error("Error creating todo:", err);
            toast.error("Network error");
        }
    }

    async function toggleCompleteTodo(todo) {
        try {
            const response = await fetch(`http://localhost:3000/todo/${todo._id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": token
                },
                body: JSON.stringify({ completed: !todo.completed })
            });
            const data = await response.json();
            if (response.ok) {
                setTodos(todos.map(t => t._id === todo._id ? data : t));
            }
        } catch (err) {
            console.error("Error updating status:", err);
        }
    }

    async function deleteTodo(id) {
        try {
            const response = await fetch(`http://localhost:3000/todo/${id}`, {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": token
                }
            });
            if (response.ok) {
                setTodos(todos.filter(t => t._id !== id));
                toast.info("Task deleted");
            }
        } catch (err) {
            console.error("Error deleting todo:", err);
            toast.error("Network error");
        }
    }

    function startEdit(todo) {
        setEditingId(todo._id);
        setEditTitle(todo.title);
        setEditDesc(todo.description);
    }

    function cancelEdit() {
        setEditingId(null);
        setEditTitle("");
        setEditDesc("");
    }

    async function submitUpdateTodo(id) {
        try {
            const response = await fetch(`http://localhost:3000/todo/${id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": token
                },
                body: JSON.stringify({ title: editTitle, description: editDesc })
            });
            const data = await response.json();
            if (response.ok) {
                setTodos(todos.map(t => t._id === id ? data : t));
                cancelEdit();
            }
        } catch (err) {
            console.error("Error updating todo:", err);
        }
    }

    const handleLogout = () => {
        localStorage.removeItem("token");
        navigate("/login");
    }

    const filteredTodos = todos.filter(todo => {
        const matchesSearch = todo.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                              todo.description.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesFilter = filter === "all" ? true :
                              filter === "active" ? !todo.completed :
                              todo.completed;
        return matchesSearch && matchesFilter;
    });

    return (
        <div className="min-h-screen bg-muted/20 p-8">
            <div className="max-w-4xl mx-auto space-y-8">
                {/* Header */}
                <header className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Your Tasks</h1>
                        <p className="text-muted-foreground">Manage your daily goals efficiently.</p>
                    </div>
                    <Button variant="outline" onClick={handleLogout} className="flex gap-2">
                        <LogOut className="w-4 h-4" />
                        Logout
                    </Button>
                </header>

                {/* Create Form */}
                <Card className="shadow-sm border-primary/10">
                    <CardHeader>
                        <CardTitle className="text-lg">Add a new Task</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={createTodo} className="flex items-center gap-4">
                            <Input 
                                placeholder="Task title..." 
                                value={newTitle}
                                onChange={(e) => setNewTitle(e.target.value)}
                                className="flex-1"
                                required
                            />
                            <Input 
                                placeholder="Description..." 
                                value={newDesc}
                                onChange={(e) => setNewDesc(e.target.value)}
                                className="flex-2"
                                required
                            />
                            <Button type="submit" className="flex gap-2 min-w-32">
                                <Plus className="w-4 h-4" />
                                Add Task
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                {/* Filters */}
                {todos.length > 0 && (
                    <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
                        <Input 
                            placeholder="Search tasks..." 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="max-w-xs bg-background shadow-sm"
                        />
                        <div className="flex bg-background rounded-md shadow-sm border p-1 space-x-1">
                            <Button 
                                variant={filter === 'all' ? 'secondary' : 'ghost'} 
                                onClick={() => setFilter('all')}
                                size="sm"
                            >All</Button>
                            <Button 
                                variant={filter === 'active' ? 'secondary' : 'ghost'} 
                                onClick={() => setFilter('active')}
                                size="sm"
                            >Active</Button>
                            <Button 
                                variant={filter === 'completed' ? 'secondary' : 'ghost'} 
                                onClick={() => setFilter('completed')}
                                size="sm"
                            >Completed</Button>
                        </div>
                    </div>
                )}

                {/* Todo List */}
                <div className="space-y-4">
                    {todos.length === 0 ? (
                        <div className="text-center py-12 text-muted-foreground bg-background rounded-lg border border-dashed">
                            No tasks yet! Add one above to get started. 🚀
                        </div>
                    ) : filteredTodos.length === 0 ? (
                        <div className="text-center py-12 text-muted-foreground bg-background/50 rounded-lg border border-dashed">
                            No tasks found matching your filters.
                        </div>
                    ) : (
                        <AnimatePresence>
                        {filteredTodos.map((todo) => (
                            <motion.div 
                                key={todo._id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
                                transition={{ duration: 0.3 }}
                            >
                                <Card className={`transition-all ${todo.completed ? 'opacity-60 bg-muted/50' : 'bg-background hover:shadow-md'}`}>
                                    <CardContent className="flex items-center justify-between p-6">
                                    {editingId === todo._id ? (
                                        <div className="w-full flex items-center justify-between gap-4">
                                            <div className="flex-1 space-y-3">
                                                <Input 
                                                    value={editTitle}
                                                    onChange={(e) => setEditTitle(e.target.value)}
                                                />
                                                <Input 
                                                    value={editDesc}
                                                    onChange={(e) => setEditDesc(e.target.value)}
                                                />
                                            </div>
                                            <div className="flex flex-col gap-2 shrink-0">
                                                <Button size="sm" onClick={() => submitUpdateTodo(todo._id)}>Save</Button>
                                                <Button size="sm" variant="outline" onClick={cancelEdit}>Cancel</Button>
                                            </div>
                                        </div>
                                    ) : (
                                        <>
                                            {/* Info Section */}
                                            <div className="flex items-start gap-4">
                                                <button 
                                                    onClick={() => toggleCompleteTodo(todo)}
                                                    className="mt-1 transition-transform hover:scale-110"
                                                >
                                                    {todo.completed ? (
                                                        <CheckCircle className="w-6 h-6 text-green-500" />
                                                    ) : (
                                                        <div className="w-6 h-6 rounded-full border-2 border-muted-foreground" />
                                                    )}
                                                </button>
                                                <div>
                                                    <h3 className={`font-semibold text-lg ${todo.completed ? 'line-through text-muted-foreground' : ''}`}>
                                                        {todo.title}
                                                    </h3>
                                                    <p className={`text-sm ${todo.completed ? 'text-muted-foreground/60' : 'text-muted-foreground'}`}>
                                                        {todo.description}
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Actions */}
                                            <div className="flex items-center gap-2">
                                                <Button 
                                                    variant="ghost" 
                                                    size="icon"
                                                    onClick={() => startEdit(todo)}
                                                    disabled={todo.completed}
                                                    title="Edit"
                                                >
                                                    <Edit2 className="w-4 h-4 text-primary" />
                                                </Button>
                                                <Button 
                                                    variant="ghost" 
                                                    size="icon"
                                                    onClick={() => deleteTodo(todo._id)}
                                                    title="Delete"
                                                >
                                                    <Trash2 className="w-4 h-4 text-destructive" />
                                                </Button>
                                            </div>
                                        </>
                                    )}
                                </CardContent>
                                </Card>
                            </motion.div>
                        ))}
                        </AnimatePresence>
                    )}
                </div>
            </div>
        </div>
    )
}

export default Home