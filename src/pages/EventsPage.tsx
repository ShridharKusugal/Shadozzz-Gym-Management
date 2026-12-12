import { useState } from 'react';
import { motion } from 'motion/react';
import {
  CalendarDays,
  MapPin,
  Users,
  Plus,
  Edit3,
  CheckCircle2,
  UserPlus,
} from 'lucide-react';
import { useGym } from '../context/GymContext';
import type { GymEvent } from '../types/gym';
import { formatCurrency, formatDate } from '../utils/format';
import { Modal } from '../components/ui/Modal';

export function EventsPage() {
  const {
    events,
    members,
    addEvent,
    updateEvent,
    toggleEventRegistration,
    toggleEventAttendance,
  } = useGym();

  const [detailEventId, setDetailEventId] = useState<string | null>(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<GymEvent | null>(null);
  const [quickRegMemberId, setQuickRegMemberId] = useState(members[0]?.id || '');

  // Form fields
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Strength Workshop');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('2027-01-10');
  const [time, setTime] = useState('08:00 AM – 09:30 AM');
  const [venue, setVenue] = useState('Main Strength Floor · Studio A');
  const [instructor, setInstructor] = useState('Rohan Deshmukh');
  const [totalSeats, setTotalSeats] = useState(24);
  const [entryFee, setEntryFee] = useState(399);

  const detailEvent = events.find((e) => e.id === detailEventId) || null;

  const openCreateModal = () => {
    setEditingEvent(null);
    setTitle('');
    setCategory('Strength Workshop');
    setDescription('Hands-on coaching session for Shadozzz members focused on performance and technique.');
    setDate('2027-01-10');
    setTime('08:00 AM – 09:30 AM');
    setVenue('Main Strength Floor · Studio A');
    setInstructor('Rohan Deshmukh');
    setTotalSeats(24);
    setEntryFee(299);
    setEditModalOpen(true);
  };

  const openEditModal = (evt: GymEvent) => {
    setEditingEvent(evt);
    setTitle(evt.title);
    setCategory(evt.category);
    setDescription(evt.description);
    setDate(evt.date);
    setTime(evt.time);
    setVenue(evt.venue);
    setInstructor(evt.instructor);
    setTotalSeats(evt.totalSeats);
    setEntryFee(evt.entryFee);
    setEditModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingEvent) {
      updateEvent({
        ...editingEvent,
        title,
        category,
        description,
        date,
        time,
        venue,
        instructor,
        totalSeats,
        entryFee,
      });
    } else {
      addEvent({
        title,
        category,
        description,
        date,
        time,
        venue,
        instructor,
        totalSeats,
        entryFee,
        coverGradient: 'from-[#151A19] via-[#1C2418] to-[#151A19]',
      });
    }
    setEditModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-2xl text-[#151A19] tracking-tight">
            Events &amp; Workshops
          </h2>
          <p className="text-sm text-zinc-500 mt-1">
            Schedule specialty clinics, track seat capacity, and simulate member registration &amp; check-in attendance.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FF6347] hover:bg-[#E55036] text-white font-display font-bold text-xs whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Create Event
        </button>
      </div>

      {/* Events Editorial Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {events.map((evt, idx) => {
          const registered = evt.registeredMemberIds.length;
          const seatsLeft = Math.max(0, evt.totalSeats - registered);
          const pct = Math.min(100, Math.round((registered / Math.max(1, evt.totalSeats)) * 100));

          return (
            <motion.div
              key={evt.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, delay: idx * 0.04 }}
              className="bg-white border border-zinc-200 rounded-2xl overflow-hidden flex flex-col justify-between"
            >
              {/* Cover Image or Editorial Typographic Header */}
              <div className="relative h-52 bg-[#151A19] overflow-hidden">
                {evt.coverImage ? (
                  <img
                    src={evt.coverImage}
                    alt={evt.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className={`w-full h-full bg-gradient-to-br ${evt.coverGradient} p-6 flex items-center justify-center`}>
                    <p className="font-display font-extrabold text-2xl text-white/90 text-center max-w-xs">
                      {evt.title}
                    </p>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-4 text-white">
                  <div>
                    <p className="text-xs font-medium text-[#FF6347]">{evt.category}</p>
                    <h3 className="font-display font-bold text-lg leading-snug mt-0.5">
                      {evt.title}
                    </h3>
                  </div>
                  <span className="font-mono text-sm font-bold text-white shrink-0 tabular-nums">
                    {evt.entryFee === 0 ? 'Free' : formatCurrency(evt.entryFee)}
                  </span>
                </div>
              </div>

              <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
                <div className="space-y-3">
                  <p className="text-sm text-zinc-600 leading-relaxed">{evt.description}</p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-zinc-600 pt-1">
                    <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                      <CalendarDays className="w-3.5 h-3.5 text-zinc-400" />
                      {formatDate(evt.date)} · {evt.time}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-zinc-400" />
                      {evt.venue}
                    </span>
                  </div>

                  {/* Seat Capacity Bar */}
                  <div className="pt-2 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1.5 text-zinc-600 font-medium">
                        <Users className="w-3.5 h-3.5 text-zinc-400" />
                        Led by {evt.instructor}
                      </span>
                      <span className="font-mono font-semibold text-[#151A19] tabular-nums">
                        {registered}/{evt.totalSeats} booked · {seatsLeft} left
                      </span>
                    </div>
                    <div className="h-2 bg-zinc-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#151A19] rounded-full transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-zinc-100 flex items-center justify-between gap-2">
                  <button
                    onClick={() => setDetailEventId(evt.id)}
                    className="px-4 py-2 rounded-lg bg-[#151A19] hover:bg-zinc-800 text-white text-xs font-semibold transition-colors"
                  >
                    Manage Registrations &amp; Attendance
                  </button>
                  <button
                    onClick={() => openEditModal(evt)}
                    className="p-2 rounded-lg text-zinc-500 hover:text-[#151A19] hover:bg-zinc-100 transition-colors"
                    title="Edit Event"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Event Details, Registration & Attendance Modal */}
      <Modal
        open={Boolean(detailEvent)}
        onClose={() => setDetailEventId(null)}
        title={detailEvent?.title || ''}
        subtitle={
          detailEvent
            ? `${formatDate(detailEvent.date)} · ${detailEvent.time} · ${detailEvent.venue}`
            : ''
        }
        size="lg"
      >
        {detailEvent && (
          <div className="space-y-6">
            {/* Simulate Member Registration */}
            <div className="p-4 rounded-xl bg-[#F5F2EA]/70 flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="flex-1">
                <p className="text-xs font-bold text-[#151A19] mb-1.5">
                  Simulate Member Registration ({detailEvent.registeredMemberIds.length}/
                  {detailEvent.totalSeats} seats)
                </p>
                <select
                  value={quickRegMemberId}
                  onChange={(e) => setQuickRegMemberId(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-zinc-300 bg-white"
                >
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.memberCode} — {m.name}
                    </option>
                  ))}
                </select>
              </div>
              <button
                onClick={() => toggleEventRegistration(detailEvent.id, quickRegMemberId)}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#FF6347] hover:bg-[#E55036] text-white text-xs font-bold whitespace-nowrap self-end"
              >
                <UserPlus className="w-3.5 h-3.5" />
                {detailEvent.registeredMemberIds.includes(quickRegMemberId)
                  ? 'Remove Registration'
                  : 'Register Member'}
              </button>
            </div>

            {/* Registered Roster & Attendance Check-in */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-display font-bold text-sm text-[#151A19]">
                  Registered Roster ({detailEvent.registeredMemberIds.length})
                </h4>
                <span className="text-xs font-mono text-emerald-700 font-semibold tabular-nums">
                  {detailEvent.attendedMemberIds.length} Checked In
                </span>
              </div>

              <div className="divide-y divide-zinc-100 border border-zinc-200 rounded-xl overflow-hidden max-h-72 overflow-y-auto">
                {detailEvent.registeredMemberIds.length === 0 ? (
                  <p className="p-6 text-center text-xs text-zinc-500">
                    No members registered yet. Select a member above to simulate enrollment.
                  </p>
                ) : (
                  detailEvent.registeredMemberIds.map((mid) => {
                    const member = members.find((m) => m.id === mid);
                    if (!member) return null;
                    const attended = detailEvent.attendedMemberIds.includes(mid);
                    return (
                      <div
                        key={mid}
                        className="px-4 py-3 flex items-center justify-between gap-3 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-[#151A19]">{member.name}</p>
                          <p className="text-zinc-500 font-mono">{member.memberCode}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => toggleEventAttendance(detailEvent.id, mid)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-colors ${
                              attended
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                            }`}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            {attended ? 'Attended' : 'Mark Attended'}
                          </button>
                          <button
                            onClick={() => toggleEventRegistration(detailEvent.id, mid)}
                            className="text-zinc-400 hover:text-rose-600 font-medium px-2"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Create / Edit Event Modal */}
      <Modal
        open={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title={editingEvent ? `Edit ${editingEvent.title}` : 'Create Demo Studio Event'}
        size="md"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">Event Title *</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Saturday Kettlebell Endurance Clinic"
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-zinc-300"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">Category</label>
              <input
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-300"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">Lead Coach</label>
              <input
                required
                value={instructor}
                onChange={(e) => setInstructor(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-300"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-zinc-300"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">Date</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-300"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">Time Window</label>
              <input
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-300"
              />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-1">
              <label className="block text-xs font-semibold text-zinc-700 mb-1">Seats</label>
              <input
                type="number"
                min={5}
                value={totalSeats}
                onChange={(e) => setTotalSeats(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-zinc-300"
              />
            </div>
            <div className="col-span-1">
              <label className="block text-xs font-semibold text-zinc-700 mb-1">Fee (₹)</label>
              <input
                type="number"
                min={0}
                value={entryFee}
                onChange={(e) => setEntryFee(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-zinc-300"
              />
            </div>
            <div className="col-span-1">
              <label className="block text-xs font-semibold text-zinc-700 mb-1">Venue</label>
              <input
                required
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-300"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-zinc-600 rounded-lg hover:bg-zinc-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-bold bg-[#FF6347] hover:bg-[#E55036] text-white rounded-lg"
            >
              {editingEvent ? 'Save Event' : 'Publish Event'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
