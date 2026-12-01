using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using EventManagement.Core.Entities;
using EventManagement.Infra.Data;

namespace EventManagement.API.Controllers;

[Route("api/[controller]")]
[ApiController]
[Authorize]
public class BookingsController : ControllerBase
{
    private readonly AppDbContext _context;

    public BookingsController(AppDbContext context)
    {
        _context = context;
    }

    // POST: api/bookings (Book an event with capacity checks)
    [HttpPost]
    public async Task<IActionResult> BookEvent([FromBody] BookingRequestDto dto)
    {
        var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (!Guid.TryParse(userIdString, out var userId))
            return Unauthorized(new { message = "Invalid user token." });

        var eventItem = await _context.Events.FindAsync(dto.EventId);
        if (eventItem == null)
            return NotFound(new { message = "Event not found." });

        if (eventItem.AvailableSeats <= 0)
            return BadRequest(new { message = "Event is fully booked / Capacity reached." });

        // Decrease available seats
        eventItem.AvailableSeats -= 1;

        var booking = new Booking
        {
            EventId = dto.EventId,
            UserId = userId,
            Status = "Confirmed",
            TicketNumber = "TKT-" + Guid.NewGuid().ToString().Substring(0, 8).ToUpper()
        };

        _context.Bookings.Add(booking);
        await _context.SaveChangesAsync();

        return Ok(new { message = "Event booked successfully!", ticketNumber = booking.TicketNumber });
    }

    // GET: api/bookings/my-bookings
    [HttpGet("my-bookings")]
    public async Task<IActionResult> GetMyBookings()
    {
        var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (!Guid.TryParse(userIdString, out var userId))
            return Unauthorized();

        var bookings = await _context.Bookings
            .Where(b => b.UserId == userId)
            .ToListAsync();

        return Ok(bookings);
    }

    // DELETE: api/bookings/{id} (Cancel booking & restore seat)
    [HttpDelete("{id}")]
    public async Task<IActionResult> CancelBooking(Guid id)
    {
        var booking = await _context.Bookings.FindAsync(id);
        if (booking == null) return NotFound(new { message = "Booking not found." });

        var eventItem = await _context.Events.FindAsync(booking.EventId);
        if (eventItem != null)
        {
            eventItem.AvailableSeats += 1; // restore seat
        }

        _context.Bookings.Remove(booking);
        await _context.SaveChangesAsync();

        return Ok(new { message = "Booking cancelled successfully." });
    }
}

public class BookingRequestDto
{
    public Guid EventId { get; set; }
}