namespace EventManagement.Core.Entities;

public class Booking
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid EventId { get; set; }
    public Guid UserId { get; set; }
    public DateTime BookingDate { get; set; } = DateTime.UtcNow;
    public string Status { get; set; } = "Confirmed"; // Confirmed, Cancelled, Waitlisted
    public string TicketNumber { get; set; } = string.Empty;
}