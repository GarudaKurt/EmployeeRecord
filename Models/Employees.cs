namespace EmployeeRecord.Models
{
    using System.ComponentModel.DataAnnotations;

    public class Employee
    {
        public int Id { get; set; }

        [Required, MaxLength(50)]
        public string FirstName { get; set; }

        [Required, MaxLength(50)]
        public string LastName { get; set; }

        [Required]
        public string Department { get; set; }

        [Range(0, double.MaxValue)]
        public double Salary { get; set; }
    }
}
