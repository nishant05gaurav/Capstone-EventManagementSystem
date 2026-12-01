using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using EventManagement.Core.Entities;
using EventManagement.Infra.Data;

namespace EventManagement.API.Controllers;

[Route("api/[controller]")]
[ApiController]
public class EventsController : ControllerBase
{
    private readonly AppDbContext _context;

    public EventsController(AppDbContext context)
    {
        _context = context;
    }

    // GET: api/events
    [HttpGet]
    public async Task<IActionResult> GetEvents()
    {
        var events = await _context.Events.ToListAsync();
        return Ok(events);
    }

    // GET: api/events/{id}
    [HttpGet("{id}")]
    public async Task<IActionResult> GetEvent(Guid id)
    {
        var eventItem = await _context.Events.FindAsync(id);
        if (eventItem == null) return NotFound(new { message = "Event not found." });
        return Ok(eventItem);
    }

    // POST: api/events (Organiser / Admin only)
    [HttpPost]
    [Authorize(Roles = "SuperAdmin,EventOrganiser")]
    public async Task<IActionResult> CreateEvent([FromBody] EventItem model)
    {
        var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (Guid.TryParse(userIdString, out var organizerId))
        {
            model.OrganizerId = organizerId;
        }

        model.AvailableSeats = model.Capacity;
        _context.Events.Add(model);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetEvent), new { id = model.Id }, model);
    }

    // PUT: api/events/{id}
    [HttpPut("{id}")]
    [Authorize(Roles = "SuperAdmin,EventOrganiser")]
    public async Task<IActionResult> UpdateEvent(Guid id, [FromBody] EventItem model)
    {
        var eventItem = await _context.Events.FindAsync(id);
        if (eventItem == null) return NotFound(new { message = "Event not found." });

        eventItem.Title = model.Title;
        eventItem.Description = model.Description;
        eventItem.Category = model.Category;
        eventItem.EventDate = model.EventDate;
        eventItem.Location = model.Location;
        eventItem.Capacity = model.Capacity;
        eventItem.Status = model.Status;

        await _context.SaveChangesAsync();
        return Ok(new { message = "Event updated successfully." });
    }

    // DELETE: api/events/{id}
    [HttpDelete("{id}")]
    [Authorize(Roles = "SuperAdmin,EventOrganiser")]
    public async Task<IActionResult> DeleteEvent(Guid id)
    {
        var eventItem = await _context.Events.FindAsync(id);
        if (eventItem == null) return NotFound(new { message = "Event not found." });

        _context.Events.Remove(eventItem);
        await _context.SaveChangesAsync();
        return Ok(new { message = "Event deleted successfully." });
    }
}