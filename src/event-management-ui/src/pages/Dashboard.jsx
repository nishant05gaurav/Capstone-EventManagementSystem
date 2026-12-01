import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function Dashboard() {
  const [events, setEvents] = useState([]);
  const [myBookings, setMyBookings] = useState([]);
  const [users, setUsers] = useState([]);
  const [activeTab, setActiveTab] = useState('events');

  // Event form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [location, setLocation] = useState('');
  const [capacity, setCapacity] = useState(50);

  const role = localStorage.getItem('role');
  const fullName = localStorage.getItem('fullName');
  const navigate = useNavigate();

  useEffect(() => {
    fetchEvents();
    fetchMyBookings();
    if (role === 'SuperAdmin') {
      fetchUsers();
    }
  }, [role]);

  const fetchEvents = async () => {
    try {
      const res = await api.get('/events');
      setEvents(res.data);
    } catch (err) {
      console.error('Error fetching events', err);
    }
  };

  const fetchMyBookings = async () => {
    try {
      const res = await api.get('/bookings/my-bookings');
      setMyBookings(res.data);
    } catch (err) {
      console.error('Error fetching bookings', err);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await api.get('/auth/users');
      setUsers(res.data);
    } catch (err) {
      console.error('Error fetching users', err);
    }
  };

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    try {
      await api.post('/events', { title, description, category, eventDate, location, capacity, status: 'Published' });
      alert('Event created successfully!');
      setTitle(''); setDescription(''); setCategory(''); setEventDate(''); setLocation('');
      fetchEvents();
    } catch (err) {
      alert('Failed to create event. Ensure you have Organiser or Admin permissions.');
    }
  };

  const handleBookEvent = async (eventId) => {
    try {
      const res = await api.post('/bookings', { eventId });
      alert(`Booking confirmed! Ticket: ${res.data.ticketNumber}`);
      fetchEvents();
      fetchMyBookings();
    } catch (err) {
      alert(err.response?.data?.message || 'Booking failed.');
    }
  };

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    try {
      await api.delete(`/bookings/${bookingId}`);
      alert('Booking cancelled successfully.');
      fetchEvents();
      fetchMyBookings();
    } catch (err) {
      alert('Failed to cancel booking.');
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  return (
    <div style={{ backgroundColor: '#0b1320', minHeight: '100vh', color: '#f8f9fa' }} className="p-4">
      <div className="container">
        {/* Header */}
        <div className="d-flex justify-content-between align-items-center mb-4 pb-3 border-bottom border-secondary">
          <div>
            <h2 className="fw-bold mb-0" style={{ color: '#f5a623' }}>Event Management System</h2>
            <p className="text-muted mb-0">Welcome back, <span className="text-white fw-semibold">{fullName}</span> <span className="badge bg-warning text-dark ms-2">{role}</span></p>
          </div>
          <button className="btn btn-outline-danger btn-sm px-3" onClick={handleLogout}>Logout</button>
        </div>

        {/* Navigation Tabs */}
        <ul className="nav nav-pills mb-4">
          <li className="nav-item">
            <button className={`nav-link ${activeTab === 'events' ? 'bg-warning text-dark fw-bold' : 'text-light'}`} onClick={() => setActiveTab('events')}>
              Explore Events
            </button>
          </li>
          <li className="nav-item ms-2">
            <button className={`nav-link ${activeTab === 'bookings' ? 'bg-warning text-dark fw-bold' : 'text-light'}`} onClick={() => setActiveTab('bookings')}>
              My Bookings ({myBookings.length})
            </button>
          </li>
          {(role === 'SuperAdmin' || role === 'EventOrganiser') && (
            <li className="nav-item ms-2">
              <button className={`nav-link ${activeTab === 'manage' ? 'bg-warning text-dark fw-bold' : 'text-light'}`} onClick={() => setActiveTab('manage')}>
                {role === 'SuperAdmin' ? 'System Administration' : 'Create Event'}
              </button>
            </li>
          )}
        </ul>

        {/* Tab 1: Explore Events */}
        {activeTab === 'events' && (
          <div>
            <h4 className="mb-3">Upcoming Technical & Cultural Events</h4>
            <div className="row">
              {events.map(ev => (
                <div className="col-md-4 mb-4" key={ev.id}>
                  <div className="card shadow border-0 h-100" style={{ backgroundColor: '#131f33', color: '#fff' }}>
                    <div className="card-body d-flex flex-column justify-content-between">
                      <div>
                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <span className="badge bg-primary">{ev.category}</span>
                          <small className="text-muted">{new Date(ev.eventDate).toLocaleDateString()}</small>
                        </div>
                        <h5 className="card-title text-warning fw-bold">{ev.title}</h5>
                        <p className="card-subtitle mb-2 text-info small"><i className="bi bi-geo-alt"></i> {ev.location}</p>
                        <p className="card-text text-light small mt-2">{ev.description}</p>
                      </div>
                      <div className="mt-3 pt-3 border-top border-secondary d-flex justify-content-between align-items-center">
                        <span className="small text-muted">Seats: <strong className="text-success">{ev.availableSeats}</strong> / {ev.capacity}</span>
                        <button 
                          className="btn btn-sm btn-warning fw-semibold" 
                          disabled={ev.availableSeats <= 0}
                          onClick={() => handleBookEvent(ev.id)}
                        >
                          {ev.availableSeats > 0 ? 'Book Ticket' : 'Sold Out'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              {events.length === 0 && <p className="text-muted">No events available right now.</p>}
            </div>
          </div>
        )}

        {/* Tab 2: My Bookings */}
        {activeTab === 'bookings' && (
          <div>
            <h4 className="mb-3">My Confirmed Tickets & Booking History</h4>
            <div className="row">
              {myBookings.map(b => {
                const eventInfo = events.find(e => e.id === b.eventId) || {};
                return (
                  <div className="col-md-6 mb-3" key={b.id}>
                    <div className="card shadow border-0" style={{ backgroundColor: '#131f33', color: '#fff' }}>
                      <div className="card-body">
                        <div className="d-flex justify-content-between">
                          <h5 className="text-warning">{eventInfo.title || 'Event'}</h5>
                          <span className="badge bg-success">{b.status}</span>
                        </div>
                        <p className="text-info small mb-1">Ticket Code: <code>{b.ticketNumber}</code></p>
                        <p className="text-muted small mb-3">Booked on: {new Date(b.bookingDate).toLocaleString()}</p>
                        <button className="btn btn-outline-danger btn-sm" onClick={() => handleCancelBooking(b.id)}>
                          Cancel Booking
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
              {myBookings.length === 0 && <p className="text-muted">You haven't booked any events yet.</p>}
            </div>
          </div>
        )}

        {/* Tab 3: Management / Admin View */}
        {activeTab === 'manage' && (
          <div>
            {(role === 'SuperAdmin' || role === 'EventOrganiser') && (
              <div className="card p-4 mb-4 shadow border-0" style={{ backgroundColor: '#131f33', color: '#fff' }}>
                <h4 className="text-warning mb-3">Publish New Event</h4>
                <form onSubmit={handleCreateEvent} className="row g-3">
                  <div className="col-md-4">
                    <label className="form-label small">Event Title</label>
                    <input type="text" className="form-control" value={title} onChange={e => setTitle(e.target.value)} required />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small">Category</label>
                    <input type="text" className="form-control" value={category} onChange={e => setCategory(e.target.value)} required />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small">Event Date & Time</label>
                    <input type="datetime-local" className="form-control" value={eventDate} onChange={e => setEventDate(e.target.value)} required />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small">Location</label>
                    <input type="text" className="form-control" value={location} onChange={e => setLocation(e.target.value)} required />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small">Capacity</label>
                    <input type="number" className="form-control" value={capacity} onChange={e => setCapacity(Number(e.target.value))} required />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small">Description</label>
                    <input type="text" className="form-control" value={description} onChange={e => setDescription(e.target.value)} required />
                  </div>
                  <div className="col-12 mt-3">
                    <button type="submit" className="btn btn-warning fw-semibold px-4">Publish Event</button>
                  </div>
                </form>
              </div>
            )}

            {role === 'SuperAdmin' && (
              <div className="card p-4 shadow border-0 mt-4" style={{ backgroundColor: '#131f33', color: '#fff' }}>
                <h4 className="text-warning mb-3">Registered Users</h4>
                <div className="table-responsive">
                  <table className="table table-dark table-hover align-middle">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Joined</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map(u => (
                        <tr key={u.id}>
                          <td>{u.fullName}</td>
                          <td>{u.email}</td>
                          <td><span className="badge bg-secondary">{u.role}</span></td>
                          <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}