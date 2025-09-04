using Microsoft.AspNetCore.Mvc;

namespace EmployeeRecord.Controllers
{
    public class HomeController : Controller
    {
        public IActionResult Index()
        {
            return View();
        }
    }
}
