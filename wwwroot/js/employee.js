$(document).ready(() => {
    let employees = [];
    let currentPage = 1;
    let totalPages = 1;
    let editingEmployeeId = null;

    const employeeModal = new bootstrap.Modal(document.getElementById('employeeModal'));

    // Load employees
    const loadEmployees = (department = "", search = "", pageNumber = 1, sort = "") => {
        const pageSize = 10;
        let url = `/api/employees?pageNumber=${pageNumber}&pageSize=${pageSize}`;
        const params = [];
        if (department) params.push("department=" + encodeURIComponent(department));
        if (search) params.push("search=" + encodeURIComponent(search));
        if (sort) params.push("sort=" + encodeURIComponent(sort));
        if (params.length) url += "&" + params.join("&");

        $.ajax({
            url,
            type: "GET",
            success: (res) => {
                employees = res.data || [];

                // Frontend sort fix
                if (sort === "asc") employees.sort((a, b) => a.salary - b.salary);
                else if (sort === "desc") employees.sort((a, b) => b.salary - a.salary);

                currentPage = res.pageNumber || 1;
                totalPages = res.totalPages || 1;
                renderTable(employees);
                renderPagination();
            },
            error: (xhr, status, error) => {
                console.error("Error loading employees:", status, error);
                alert("Error loading employees.");
            }
        });
    };

    // Display employees table
    const renderTable = (rows) => {
        const tbody = $("#employeesTableBody").empty();
        if (!rows.length) {
            tbody.html('<tr><td colspan="6" class="text-center text-muted">No employees found</td></tr>');
            return;
        }

        rows.forEach(emp => {
            tbody.append(`
                <tr>
                    <td>${emp.id}</td>
                    <td>${emp.firstName}</td>
                    <td>${emp.lastName}</td>
                    <td>${emp.department}</td>
                    <td>${emp.salary}</td>
                    <td class="text-center">
                        <button class="btn btn-sm btn-outline-success me-1" data-id="${emp.id}" data-action="edit">
                            <i class="bi bi-pencil"></i>
                        </button>
                        <button class="btn btn-sm btn-outline-danger" data-id="${emp.id}" data-action="delete">
                            <i class="bi bi-trash"></i>
                        </button>
                    </td>
                </tr>
            `);
        });
    };

    // Render
    const renderPagination = () => {
        $("#pageInfo").text(`${currentPage} of ${totalPages}`);
        $("#prevPage").prop("disabled", currentPage === 1);
        $("#nextPage").prop("disabled", currentPage === totalPages);

        const container = $("#pageNumbers").empty();
        let start = Math.max(1, currentPage - 2);
        let end = Math.min(totalPages, start + 4);
        if (end - start < 4) start = Math.max(1, end - 4);

        for (let i = start; i <= end; i++) {
            const btn = $(`<button class="btn btn-outline-primary btn-sm">${i}</button>`);
            if (i === currentPage) btn.addClass("active");
            btn.on("click", () => loadEmployees(
                $("#departmentFilter").val(),
                $("#searchName").val().trim(),
                i,
                $("#salarySort").val()
            ));
            container.append(btn);
        }

        if (end < totalPages) container.append('<span class="px-1">...</span>');
    };

    // Pagination button states
    $("#prevPage").click(() => {
        if (currentPage > 1) loadEmployees(
            $("#departmentFilter").val(),
            $("#searchName").val().trim(),
            currentPage - 1,
            $("#salarySort").val()
        );
    });

    $("#nextPage").click(() => {
        if (currentPage < totalPages) loadEmployees(
            $("#departmentFilter").val(),
            $("#searchName").val().trim(),
            currentPage + 1,
            $("#salarySort").val()
        );
    });

    // search, filter, sort
    $("#searchName").on("input", () => loadEmployees(
        $("#departmentFilter").val(),
        $("#searchName").val().trim(),
        1,
        $("#salarySort").val()
    ));

    $("#departmentFilter, #salarySort").on("change", () => loadEmployees(
        $("#departmentFilter").val(),
        $("#searchName").val().trim(),
        1,
        $("#salarySort").val()
    ));

    // Add Employee modal
    $("#addEmployeeBtn").click(() => {
        editingEmployeeId = null;
        $("#employeeForm")[0].reset();
        $("#formAlert").addClass("d-none");
        $("#employeeModalLabel").text("Add New Employee");
        $("#saveEmployee").text("Save Employee");
        employeeModal.show();
    });

    // Save Employee
    $("#saveEmployee").click(() => {
        const employeeData = {
            firstName: $("#empFirstname").val().trim(),
            lastName: $("#empLastname").val().trim(),
            department: $("#empDepartment").val(),
            salary: parseFloat($("#empSalary").val())
        };

        if (!employeeData.firstName || !employeeData.lastName || !employeeData.department || isNaN(employeeData.salary)) {
            $("#formAlert").removeClass("d-none").text("⚠️ Please fill in all fields correctly.");
            return;
        }

        $("#formAlert").addClass("d-none");

        const method = editingEmployeeId ? "PUT" : "POST";
        const url = editingEmployeeId ? `/api/employees/${editingEmployeeId}` : "/api/employees";

        $.ajax({
            url,
            type: method,
            contentType: "application/json",
            data: JSON.stringify(employeeData),
            success: () => {
                employeeModal.hide();
                loadEmployees(
                    $("#departmentFilter").val(),
                    $("#searchName").val().trim(),
                    currentPage,
                    $("#salarySort").val()
                );
            },
            error: () => {
                $("#formAlert").removeClass("d-none").text("❌ Failed to save/update employee.");
            }
        });
    });

    // Update Employee
    $(document).on("click", "button[data-action='edit']", function () {
        const id = $(this).data("id");
        const emp = employees.find(e => e.id === id);
        if (!emp) return;

        editingEmployeeId = id;
        $("#empFirstname").val(emp.firstName);
        $("#empLastname").val(emp.lastName);
        $("#empDepartment").val(emp.department);
        $("#empSalary").val(emp.salary);
        $("#formAlert").addClass("d-none");
        $("#employeeModalLabel").text("Edit Employee");
        $("#saveEmployee").text("Update Employee");
        employeeModal.show();
    });

    // Delete Employee
    $(document).on("click", "button[data-action='delete']", function () {
        const id = $(this).data("id");
        if (!confirm("Delete this employee?")) return;

        $.ajax({
            url: `/api/employees/${id}`,
            type: "DELETE",
            success: () => loadEmployees(
                $("#departmentFilter").val(),
                $("#searchName").val().trim(),
                currentPage,
                $("#salarySort").val()
            ),
            error: () => alert("Failed to delete.")
        });
    });

    // init load
    loadEmployees();
});
