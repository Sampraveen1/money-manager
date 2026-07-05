import React, { useEffect, useState } from 'react'
import Dashboard from '../components/Dashboard';
import { useUser } from '../hooks/useUser';
import { Plus } from 'lucide-react';
import CategoryList from '../components/CategoryList';
import { API_ENDPOINTS } from '../util/apiEndpoints';
import axiosConfig from "../util/axiosConfig";
import toast from 'react-hot-toast';
import Modal from '../components/Modal';
import AddCategoryForm from '../components/AddCategoryForm';

const Category = () => {
  useUser();
  const [loading, setIsLoading] = useState(false);
  const [categoryData, setCategoryData] = useState([]);
  const [openAddCategoryModal, setOpenAddCategoryModal] = useState(false);
  const [openEditCategoryModal, setOpenEditCategoryModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);

  console.log('categoryData', categoryData);

  const fetchingCategoryDetails = async () => {
    if (loading) return;

    setIsLoading(true);

    try {
      const response = await axiosConfig.get(API_ENDPOINTS.GET_ALL_CATEGORIES);
      if (response.status === 200) {
        console.log('categories', response.data);
        setCategoryData(response.data);
      }
    } catch (error) {
      console.error('Something went wrong. Please try again.', error);
      toast.error(error.message);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    fetchingCategoryDetails();
  }, [])


  const handleAddCategory = async (category) => {
    const { name, type, icon } = category;

    if (!name.trim()) {
      toast.error("Category name is required");
      return;
    }

    const isDuplicate = categoryData.some((category) => {
      return category.name.toLowerCase() === name.trim().toLowerCase();
    })

    if (isDuplicate) {
      toast.error("Category name already exists");
      return;
    }

    try {
      const response = await axiosConfig.post(API_ENDPOINTS.ADD_CATEGORY, { name, type, icon });
      if (response.status === 201) {
        toast.success("Category added successfully");
        setOpenAddCategoryModal(false);
        fetchingCategoryDetails();
      }
    } catch (error) {
      console.error("Error adding category", error);
      toast.error(error.response?.data?.message || "Failed to add category");
    }

  }


  const handleEditCategory = (categoryToEdit) => {
    setSelectedCategory(categoryToEdit);
    setOpenEditCategoryModal(true);
  }

  const handleUpdateCategory = async (updatedCategory) => {
    const { id, name, type, icon } = updatedCategory;
    if (!name.trim()) {
      toast.error("Category name is required");
      return;
    }

    if (!id) {
      toast.error("Category id is missing for update ");
      return;
    }

    try {
      await axiosConfig.put(API_ENDPOINTS.UPDATE_CATEGORY(id), { id, name, type, icon });
      setOpenEditCategoryModal(false);
      setSelectedCategory(null);
      toast.success("Category updated successfully");
      fetchingCategoryDetails();
    } catch (error) {
      console.error("Error updating category", error?.response?.data?.message || error.message);
      toast.error(error?.response?.data?.message || "Failed to update category");
    }
  }


  return (
    <Dashboard activeMenu="Category">
      <div className='my-5 mx-auto'>
        {/* Add button to add category*/}
        <div className="flex justify-between items-center mb-5">
          <h2 className='text-2xl font-semibold'>All Categories</h2>
          <button
            onClick={() => setOpenAddCategoryModal(true)}
            className='add-btn flex items-center gap-1' >
            <Plus size={15} />
            Add Category
          </button>
        </div>

        {/* Category List */}
        <CategoryList categories={categoryData} onEditCategory={handleEditCategory} />


        {/* Adding category modal*/}
        <Modal
          isOpen={openAddCategoryModal}
          onClose={() => setOpenAddCategoryModal(false)}
          title="Add Category"
        >
          <AddCategoryForm onAddCategory={handleAddCategory} />
        </Modal>


        {/* Updating category modal*/}
        <Modal
          onClose={() => {
            setOpenEditCategoryModal(false);
            setSelectedCategory(null);
          }}
          isOpen={openEditCategoryModal}
          title="Upload Category"
        >
          <AddCategoryForm
            initialCategoryData={selectedCategory}
            onAddCategory={handleUpdateCategory}
            isEditing={true}
          />
        </Modal>

      </div>
    </Dashboard >
  )
}

export default Category;