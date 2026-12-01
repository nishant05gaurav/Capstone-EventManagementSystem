using Microsoft.EntityFrameworkCore;
using EventManagement.Core.Entities;

namespace EventManagement.Infra.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<User> Users => Set<User>();
    public DbSet<EventItem> Events => Set<EventItem>();
    public DbSet<Booking> Bookings => Set<Booking>();
}